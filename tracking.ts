import * as TaskManager from "expo-task-manager";
import * as Location from "expo-location";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { GpsPoint, Trip, AppData } from "./types";
import { emptyData } from "./storage";

export const LOCATION_TASK = "ORTSSPUR_BACKGROUND_LOCATION";
const KEY = "ortsspur.mobile.v2";
const MOTION_KEY = "ortsspur.motion.v2";
const START_SPEED_MPS = 2.8;
const STOP_SPEED_MPS = 0.7;
const START_CONFIRM_MS = 25_000;
const STOP_AFTER_MS = 4 * 60_000;
const MAX_ACCURACY_M = 65;
const MIN_POINT_DISTANCE_M = 4;

const distance = (a:GpsPoint,b:GpsPoint) => {
 const rad=(v:number)=>v*Math.PI/180, R=6371000;
 const dLat=rad(b.latitude-a.latitude),dLon=rad(b.longitude-a.longitude);
 const h=Math.sin(dLat/2)**2+Math.cos(rad(a.latitude))*Math.cos(rad(b.latitude))*Math.sin(dLon/2)**2;
 return 2*R*Math.asin(Math.sqrt(h));
};
async function load():Promise<AppData>{
 try { const s=await AsyncStorage.getItem(KEY); return s?{...emptyData,...JSON.parse(s)}:emptyData; }
 catch { return {...emptyData}; }
}
async function save(d:AppData){ await AsyncStorage.setItem(KEY,JSON.stringify(d)); }
function pointFromLocation(l:Location.LocationObject):GpsPoint {
 return {latitude:l.coords.latitude,longitude:l.coords.longitude,timestamp:l.timestamp,speed:l.coords.speed,accuracy:l.coords.accuracy,altitude:l.coords.altitude};
}
function finishTrip(d:AppData, endedAt:number):AppData {
 if(!d.activePoints.length||!d.activeStartedAt) return {...d,activePoints:[],activeStartedAt:null};
 // Do not include the four-minute stationary confirmation tail in the saved route.
 const routePoints=d.activePoints.filter(p=>p.timestamp<=endedAt);
 if(routePoints.length<2) return {...d,activePoints:[],activeStartedAt:null};
 let meters=0; for(let i=1;i<routePoints.length;i++) meters+=distance(routePoints[i-1],routePoints[i]);
 const trip:Trip={id:`trip-${d.activeStartedAt}`,vehicle:d.vehicle,startedAt:d.activeStartedAt,endedAt,points:routePoints,distanceM:meters,durationS:Math.max(0,Math.round((endedAt-d.activeStartedAt)/1000))};
 return {...d,trips:[trip,...d.trips].slice(0,500),activePoints:[],activeStartedAt:null};
}

// Must be defined at module scope so Android can execute it after the JS UI is closed.
TaskManager.defineTask(LOCATION_TASK, async ({data,error})=>{
 if(error||!data) return;
 const locations=(data as {locations:Location.LocationObject[]}).locations;
 let d=await load();
 let meta:{movingSince:number|null;stillSince:number|null;lastObserved:GpsPoint|null;movingPoints:GpsPoint[]}={movingSince:null,stillSince:null,lastObserved:null,movingPoints:[]};
 try { const raw=await AsyncStorage.getItem(MOTION_KEY); if(raw) meta={...meta,...JSON.parse(raw)}; } catch {}
 for(const loc of locations){
  const p=pointFromLocation(loc);
  if(p.accuracy!==null&&p.accuracy>MAX_ACCURACY_M) continue;
  const last=d.activePoints[d.activePoints.length-1]??meta.lastObserved;
  const elapsed=last?Math.max(1,(p.timestamp-last.timestamp)/1000):1;
  const derivedSpeed=last?distance(last,p)/elapsed:0;
  // Some Android location providers report 0 m/s while coordinates clearly move.
  // Use the stronger of the sensor speed and the GPS-derived speed to avoid missed trips.
  const speed=(p.speed!==null&&p.speed>=0)?Math.max(p.speed,derivedSpeed):derivedSpeed;
  if(!d.activeStartedAt){
   const startThreshold=d.vehicle==="walking"?0.9:d.vehicle==="bicycle"?1.8:START_SPEED_MPS;
   if(speed>=startThreshold){
    if(meta.movingSince===null){ meta.movingSince=p.timestamp; meta.movingPoints=[]; }
    meta.movingPoints=[...meta.movingPoints,p].slice(-30);
    if(p.timestamp-meta.movingSince>=START_CONFIRM_MS){
     d={...d,activeStartedAt:meta.movingSince,activePoints:meta.movingPoints};
     meta.stillSince=null;
    }
   } else { meta.movingSince=null; meta.movingPoints=[]; }
  } else {
   const previous=d.activePoints[d.activePoints.length-1];
   if(!previous||distance(previous,p)>=MIN_POINT_DISTANCE_M) d={...d,activePoints:[...d.activePoints,p].slice(-30000)};
   const stopThreshold=d.vehicle==="walking"?0.25:d.vehicle==="bicycle"?0.45:STOP_SPEED_MPS;
   if(speed<stopThreshold){
    if(meta.stillSince===null) meta.stillSince=p.timestamp;
    if(p.timestamp-meta.stillSince>=STOP_AFTER_MS){
     d=finishTrip(d,meta.stillSince);
     meta.movingSince=null; meta.stillSince=null; meta.movingPoints=[];
    }
   } else meta.stillSince=null;
  }
  meta.lastObserved=p;
 }
 await AsyncStorage.setItem(MOTION_KEY,JSON.stringify(meta));
 await save(d);
});

export async function requestTrackingPermissions(){
 const available=await TaskManager.isAvailableAsync();
 if(!available) throw new Error("Der Android-Hintergrunddienst ist auf diesem Gerät nicht verfügbar.");
 const services=await Location.hasServicesEnabledAsync();
 if(!services) throw new Error("Bitte aktiviere zuerst den Standort (GPS) in den Android-Schnelleinstellungen.");
 const existingFg=await Location.getForegroundPermissionsAsync();
 const fg=existingFg.status==="granted"?existingFg:await Location.requestForegroundPermissionsAsync();
 if(fg.status!=="granted") throw new Error("Standortfreigabe während der Nutzung fehlt.");
 const existingBg=await Location.getBackgroundPermissionsAsync();
 const bg=existingBg.status==="granted"?existingBg:await Location.requestBackgroundPermissionsAsync();
 if(bg.status!=="granted") throw new Error("Hintergrund-Standortfreigabe fehlt. Bitte unter Android: Einstellungen → Apps → OrtsSpur → Berechtigungen → Standort → Immer zulassen auswählen.");
 return true;
}
export async function startAutomaticTracking(){
 await requestTrackingPermissions();
 const started=await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK);
 if(!started) await Location.startLocationUpdatesAsync(LOCATION_TASK,{
  accuracy:Location.Accuracy.High,
  timeInterval:5000,distanceInterval:8,
  pausesUpdatesAutomatically:false,
  showsBackgroundLocationIndicator:true,
  foregroundService:{notificationTitle:"OrtsSpur zeichnet Fahrten auf",notificationBody:"Automatische Fahrterkennung ist aktiv. Tippe hier, um OrtsSpur zu öffnen.",notificationColor:"#176B50"}
 });
}
export async function stopTracking(){
 if(await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK)) await Location.stopLocationUpdatesAsync(LOCATION_TASK);
 const d=await load();
 if(d.activeStartedAt && d.activePoints.length>=2){ await save(finishTrip(d,Date.now())); }
 else if(d.activeStartedAt || d.activePoints.length){ await save({...d,activeStartedAt:null,activePoints:[]}); }
 await AsyncStorage.removeItem(MOTION_KEY);
}
