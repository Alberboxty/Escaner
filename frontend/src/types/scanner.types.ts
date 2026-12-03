
export interface Resultado {
  valor: string;
  formato: string;
}

export interface RangoZoom {
  min: number;
  max: number;
}

export type EstadoEscaner =
    | 'inactivo'
    | 'iniciando'
    | 'activo'
    | 'cerrando';


export interface BarcodeScannerProps {

    onDetectar?: (resultado: Resultado) => void;

    mostrarResultado?: boolean;

    cerrarAlDetectar?: boolean;

}

export interface CameraViewport {

    x: number;

    y: number;

    width: number;

    height: number;

}