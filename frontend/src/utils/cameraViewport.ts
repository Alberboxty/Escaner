import type {
    CameraViewport
} from '../types/scanner.types';


export const obtenerDimensionesVisor = (
    elemento: HTMLElement
): CameraViewport => {

    const rect = elemento.getBoundingClientRect();


    const width = elemento.clientWidth;

    const height = elemento.clientHeight;


    if (width <= 0 || height <= 0) {

        throw new Error(
            'El visor de la cámara no tiene dimensiones válidas.'
        );

    }


    return {

        x: Math.round(
            rect.left + elemento.clientLeft
        ),

        y: Math.round(
            rect.top + elemento.clientTop
        ),

        width: Math.round(width),

        height: Math.round(height)

    };

};