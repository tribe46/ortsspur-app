export type Vehicle = "car" | "motorcycle" | "truck" | "bicycle" | "walking";
export type GpsPoint = { latitude:number; longitude:number; timestamp:number; speed:number|null; accuracy:number|null; altitude:number|null };
export type SavedPlace = { id:string; name:string; latitude:number; longitude:number; createdAt:number; tripId:string|null };
export type Trip = { id:string; vehicle:Vehicle; startedAt:number; endedAt:number; points:GpsPoint[]; distanceM:number; durationS:number };
export type AppData = { trips:Trip[]; activePoints:GpsPoint[]; activeStartedAt:number|null; vehicle:Vehicle; places:SavedPlace[] };
