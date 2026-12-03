import { CameraPreview } from '@capgo/camera-preview';

import type {
    BarcodeScannedEvent,
    BarcodeScanErrorEvent
} from '@capgo/camera-preview';

import type {
    CameraViewport
} from '../types/scanner.types';


// PERMISOS

export const comprobarPermisoCamara = async () => {
    const permisos = await CameraPreview.checkPermissions();

    return permisos.camera;
};


export const solicitarPermisoCamara = async () => {
    const permisos = await CameraPreview.requestPermissions({
        disableAudio: true,
        showSettingsAlert: true
    });

    return permisos.camera;
};


// CÁMARA

export const iniciarEscaner = async (
    viewport: CameraViewport
) => {

    await CameraPreview.start({

        position: 'rear',

        positioning: 'top',

        toBack: true,

        disableAudio: true,

        x: viewport.x,

        y: viewport.y,

        width: viewport.width,

        height: viewport.height,

        aspectMode: 'cover',

        includeSafeAreaInsets: false,

        barcodeScanner: {
            detectionInterval: 300
        }

    });


    const dimensiones =
        await CameraPreview.getPreviewSize();

    console.log(
        'Visor HTML:',
        JSON.stringify(viewport)
    );

    console.log(
        'Visor nativo:',
        JSON.stringify(dimensiones)
    );

};


export const detenerEscaner = async () => {
    await CameraPreview.stop();
};


export const comprobarCamaraActiva = async () => {
    const resultado = await CameraPreview.isRunning();

    return resultado.isRunning;
};


// ACTUALIZAR VISOR

export const actualizarVisor = async (
    viewport: CameraViewport
) => {

    await CameraPreview.setPreviewSize({

        x: viewport.x,

        y: viewport.y,

        width: viewport.width,

        height: viewport.height

    });

};


// EVENTOS

export const escucharCodigos = (
    callback: (evento: BarcodeScannedEvent) => void
) => {

    return CameraPreview.addListener(
        'barcodeScanned',
        callback
    );

};


export const escucharErrores = (
    callback: (evento: BarcodeScanErrorEvent) => void
) => {

    return CameraPreview.addListener(
        'barcodeScanError',
        callback
    );

};


// ZOOM

export const obtenerZoom = async () => {
    return await CameraPreview.getZoom();
};


export const establecerZoom = async (
    valor: number
) => {

    await CameraPreview.setZoom({
        level: valor
    });

};


// LINTERNA

export const comprobarLinterna = async () => {

    const resultado =
        await CameraPreview.getSupportedFlashModes();

    return resultado.result.includes('torch');

};


export const establecerLinterna = async (
    activa: boolean
) => {

    await CameraPreview.setFlashMode({
        flashMode: activa ? 'torch' : 'off'
    });

};