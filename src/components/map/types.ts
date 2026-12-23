import type { Coordinates } from '@/api/types';

export interface MapMarker {
  key: string;
  coordinate: Coordinates;
  title?: string;
  color?: string;
  /** Чирж байрлалыг өөрчилж болно. */
  draggable?: boolean;
}

export interface CurrentLocationMapProps {
  /** Газрын зураг дээр дарахад тэр цэгийн координат. */
  onPressCoordinate?: (coords: Coordinates) => void;
  /** Сонгосон нэг цэг (жишээ нь очих газар). Чирж болно → onPressCoordinate дуудна. */
  marker?: Coordinates | null;
  /** Нэмэлт тэмдэглэгээнүүд (гэр, ажил, завсрын цэг). */
  markers?: MapMarker[];
  /** Pin чирж дуусахад. */
  onMarkerDragEnd?: (key: string, coords: Coordinates) => void;
  /** Зурах шугам (жолоочийн маршрут). */
  polyline?: Coordinates[];
  /** Энэ цэг рүү камер шилжүүлнэ (хайлтын үр дүн гэх мэт). */
  focus?: Coordinates | null;
}

/** marker-ийг markers жагсаалтад нэгтгэнэ. */
export function allMarkers({ marker, markers }: CurrentLocationMapProps): MapMarker[] {
  return [
    ...(marker ? [{ key: '__pin', coordinate: marker, draggable: true }] : []),
    ...(markers ?? []),
  ];
}

export function handleDragEnd(props: CurrentLocationMapProps, key: string, coords: Coordinates) {
  if (key === '__pin') props.onPressCoordinate?.(coords);
  else props.onMarkerDragEnd?.(key, coords);
}

// Байршил олдохгүй үед Улаанбаатарын төв.
export const UB_CENTER: Coordinates = { latitude: 47.9186, longitude: 106.9176 };
