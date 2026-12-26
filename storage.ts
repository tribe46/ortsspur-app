import AsyncStorage from "@react-native-async-storage/async-storage";
import { AppData } from "./types";
const KEY = "ortsspur.mobile.v2";
export const emptyData:AppData = { trips:[], activePoints:[], activeStartedAt:null, vehicle:"car", places:[] };
export async function readData():Promise<AppData>{
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) return { ...emptyData, ...JSON.parse(raw) };
    // Migrate the first mobile prototype without discarding its saved trips.
    const old = await AsyncStorage.getItem("ortsspur.mobile.v1");
    if (old) { const migrated = { ...emptyData, ...JSON.parse(old) }; await AsyncStorage.setItem(KEY, JSON.stringify(migrated)); return migrated; }
    return emptyData;
  } catch { return emptyData; }
}
export async function writeData(data:AppData){ await AsyncStorage.setItem(KEY,JSON.stringify(data)); }
