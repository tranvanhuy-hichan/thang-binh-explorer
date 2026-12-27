import L from "leaflet";

export const MOBILE_MAP_QUERY = "(max-width: 1023px)";
export const OVERVIEW_CENTER: L.LatLngTuple = [15.71, 108.365];
export const overviewZoom = () => (matchMedia(MOBILE_MAP_QUERY).matches ? 11 : 12);
