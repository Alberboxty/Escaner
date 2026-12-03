import { useEffect, useRef, useState } from 'react';

import type { PluginListenerHandle } from '@capacitor/core';

import type {
    Resultado,
    RangoZoom,
    EstadoEscaner
} from '../types/scanner.types';

import { isNativePlatform } from '../utils/platform';

import {
    obtenerDimensionesVisor
} from '../utils/cameraViewport';

import {
    comprobarPermisoCamara,
    solicitarPermisoCamara,
    iniciarEscaner,
    detenerEscaner,
    comprobarCamaraActiva,
    escucharCodigos,
    escucharErrores,
    obtenerZoom,
    establecerZoom,
    comprobarLinterna,
    establecerLinterna,
    actualizarVisor
} from '../services/barcodeScanner.service';

import {
    prepararAudio,
    reproducirPitido,
    liberarAudio
} from '../services/sound.service';


export function useBarcodeScanner() {

    // ESTADOS

    const [estado, setEstado] =
        useState<EstadoEscaner>('inactivo');

    const [resultado, setResultado] =
        useState<Resultado | null>(null);

    const [error, setError] =
        useState<string | null>(null);

    const [permisoDenegado, setPermisoDenegado] =
        useState(false);

    const [rango, setRango] =
        useState<RangoZoom | null>(null);

    const [zoom, setZoom] =
        useState(1);

    const [tieneLinterna, setTieneLinterna] =
        useState(false);

    const [linterna, setLinterna] =
        useState(false);


    // REFERENCIAS

    const visorRef = useRef<HTMLElement | null>(null);

    const listeners = useRef<PluginListenerHandle[]>([]);

    const ocupado = useRef(false);

    const montado = useRef(true);

    const sesion = useRef(0);

    const estadoRef =
        useRef<EstadoEscaner>('inactivo');

    const ultimoCodigo =
        useRef<Resultado | null>(null);


    // ACTUALIZAR ESTADO

    const actualizarEstado = (
        nuevo: EstadoEscaner
    ) => {

        estadoRef.current = nuevo;

        if (montado.current) {

            setEstado(nuevo);

        }

    };


    // LIBERAR RECURSOS

    const liberarRecursos = async () => {

        const registrados =
            listeners.current.splice(0);

        await Promise.allSettled(

            registrados.map(
                listener => listener.remove()
            )

        );


        try {

            const activa =
                await comprobarCamaraActiva();

            if (activa) {

                await detenerEscaner();

            }

            document.documentElement.classList.remove(
                'escaneando'
            );

        } finally {

            ultimoCodigo.current = null;

            await liberarAudio().catch(console.warn);

        }

    };


    // ABRIR ESCÁNER

    const abrirEscaner = async () => {

        if (!isNativePlatform || ocupado.current) return;

        if (estadoRef.current !== 'inactivo') return;


        ocupado.current = true;

        let inicioCorrecto = false;

        const idSesion = ++sesion.current;


        const vigente = () =>

            montado.current &&
            sesion.current === idSesion;


        actualizarEstado('iniciando');

        setError(null);

        setPermisoDenegado(false);

        setRango(null);

        setZoom(1);

        setTieneLinterna(false);

        setLinterna(false);

        ultimoCodigo.current = null;


        try {

            // PREPARAR SONIDO

            try {

                await prepararAudio();

            } catch (e) {

                console.warn(
                    'Audio no disponible:',
                    e
                );

            }


            if (!vigente()) return;


            // COMPROBAR PERMISOS

            let permiso =
                await comprobarPermisoCamara();

            if (!vigente()) return;


            if (permiso !== 'granted') {

                permiso =
                    await solicitarPermisoCamara();

            }


            if (!vigente()) return;


            if (permiso !== 'granted') {

                setPermisoDenegado(true);

                return;

            }


            // ESCUCHAR CÓDIGOS

            const listenerCodigos =
                await escucharCodigos(({ barcodes }) => {

                    if (!vigente()) return;

                    const codigo = barcodes[0];

                    if (!codigo?.value) return;


                    if (

                        ultimoCodigo.current?.valor === codigo.value &&

                        ultimoCodigo.current?.formato === codigo.format

                    ) {

                        return;

                    }


                    const nuevoResultado: Resultado = {

                        valor: codigo.value,

                        formato: codigo.format

                    };


                    ultimoCodigo.current = nuevoResultado;

                    setResultado(nuevoResultado);


                    try {

                        reproducirPitido();

                    } catch (e) {

                        console.warn(
                            'No se pudo reproducir el pitido:',
                            e
                        );

                    }

                });


            listeners.current.push(listenerCodigos);


            if (!vigente()) return;


            // ESCUCHAR ERRORES

            const listenerErrores =
                await escucharErrores(({ message }) => {

                    if (vigente()) {

                        setError(message);

                    }

                });


            listeners.current.push(listenerErrores);


            if (!vigente()) return;


            // OBTENER DIMENSIONES DEL VISOR

            const visor = visorRef.current;

            if (!visor) {

                throw new Error(
                    'No se ha encontrado el visor de la cámara.'
                );

            }


            const viewport =
                obtenerDimensionesVisor(visor);


            // ACTIVAR TRANSPARENCIA

            document.documentElement.classList.add(
                'escaneando'
            );


            // INICIAR CÁMARA DENTRO DEL VISOR

            await iniciarEscaner(viewport);


            if (!vigente()) return;


            // OBTENER ZOOM

            try {

                const datosZoom =
                    await obtenerZoom();

                if (!vigente()) return;


                if (datosZoom.max > datosZoom.min) {

                    setRango({

                        min: datosZoom.min,

                        max: datosZoom.max

                    });

                    setZoom(datosZoom.current);

                }

            } catch (e) {

                console.warn(
                    'Zoom no disponible:',
                    e
                );

            }


            // COMPROBAR LINTERNA

            try {

                const disponible =
                    await comprobarLinterna();

                if (!vigente()) return;

                setTieneLinterna(disponible);

            } catch (e) {

                console.warn(
                    'Linterna no disponible:',
                    e
                );

            }


            // CÁMARA ACTIVA

            if (vigente()) {

                actualizarEstado('activo');

                inicioCorrecto = true;

            }

        } catch (e) {

            if (vigente()) {

                setError(
                    e instanceof Error
                        ? e.message
                        : String(e)
                );

            }

        } finally {

            if (!inicioCorrecto || !vigente()) {

                try {

                    await liberarRecursos();

                    actualizarEstado('inactivo');

                } catch (e) {

                    actualizarEstado('activo');

                    if (montado.current) {

                        setError(
                            e instanceof Error
                                ? e.message
                                : String(e)
                        );

                    }

                }

            }

            ocupado.current = false;

        }

    };


    // CERRAR ESCÁNER

    const cerrarEscaner = async () => {

        if (ocupado.current) return;

        if (estadoRef.current !== 'activo') return;


        ocupado.current = true;

        sesion.current++;


        actualizarEstado('cerrando');


        try {

            await liberarRecursos();


            if (montado.current) {

                setLinterna(false);

                setTieneLinterna(false);

                setRango(null);

                setZoom(1);

            }


            actualizarEstado('inactivo');

        } catch (e) {

            if (montado.current) {

                setError(
                    e instanceof Error
                        ? e.message
                        : String(e)
                );

            }

            actualizarEstado('activo');

        } finally {

            ocupado.current = false;

        }

    };


    // CAMBIAR ZOOM

    const cambiarZoom = async (
        valor: number
    ) => {

        if (estadoRef.current !== 'activo') return;


        const idSesion = sesion.current;


        try {

            await establecerZoom(valor);


            if (

                montado.current &&

                sesion.current === idSesion

            ) {

                setZoom(valor);

            }

        } catch (e) {

            if (

                montado.current &&

                sesion.current === idSesion

            ) {

                setError(String(e));

            }

        }

    };


    // ALTERNAR LINTERNA

    const alternarLinterna = async () => {

        if (

            estadoRef.current !== 'activo' ||

            !tieneLinterna

        ) return;


        const idSesion = sesion.current;


        try {

            const nuevoEstado = !linterna;

            await establecerLinterna(nuevoEstado);


            if (

                montado.current &&

                sesion.current === idSesion

            ) {

                setLinterna(nuevoEstado);

            }

        } catch (e) {

            if (

                montado.current &&

                sesion.current === idSesion

            ) {

                setError(String(e));

            }

        }

    };


    // ABRIR AJUSTES

    const abrirAjustes = async () => {

        try {

            const permiso =
                await solicitarPermisoCamara();


            if (montado.current) {

                setPermisoDenegado(
                    permiso !== 'granted'
                );

            }

        } catch (e) {

            if (montado.current) {

                setError(String(e));

            }

        }

    };


    // SINCRONIZAR POSICIÓN Y TAMAÑO DEL VISOR

    useEffect(() => {

        if (estado !== 'activo') return;

        if (!isNativePlatform) return;


        const visor = visorRef.current;

        if (!visor) return;


        const idSesion = sesion.current;

        let frame = 0;

        let actualizando = false;

        let pendiente = false;

        let cancelado = false;


        const vigente = () =>

            !cancelado &&

            montado.current &&

            sesion.current === idSesion &&

            estadoRef.current === 'activo';


        const sincronizar = async () => {

            if (!vigente()) return;


            if (actualizando) {

                pendiente = true;

                return;

            }


            actualizando = true;


            try {

                const viewport =
                    obtenerDimensionesVisor(visor);


                await actualizarVisor(viewport);

            } catch (e) {

                if (vigente()) {

                    console.warn(
                        'Error al actualizar el visor:',
                        e
                    );

                }

            } finally {

                actualizando = false;


                if (pendiente && vigente()) {

                    pendiente = false;

                    programarActualizacion();

                }

            }

        };


        const programarActualizacion = () => {

            if (!vigente()) return;


            cancelAnimationFrame(frame);


            frame = requestAnimationFrame(() => {

                void sincronizar();

            });

        };


        // DETECTAR CAMBIOS DE TAMAÑO

        const observer = new ResizeObserver(
            programarActualizacion
        );

        observer.observe(visor);


        // DETECTAR CAMBIOS DE PANTALLA

        window.addEventListener(
            'resize',
            programarActualizacion
        );


        // DETECTAR DESPLAZAMIENTO

        window.addEventListener(
            'scroll',
            programarActualizacion,
            true
        );


        // DETECTAR CAMBIOS DEL ÁREA VISIBLE

        window.visualViewport?.addEventListener(
            'resize',
            programarActualizacion
        );

        window.visualViewport?.addEventListener(
            'scroll',
            programarActualizacion
        );


        programarActualizacion();


        // LIMPIAR OBSERVADORES Y EVENTOS

        return () => {

            cancelado = true;

            observer.disconnect();

            cancelAnimationFrame(frame);


            window.removeEventListener(
                'resize',
                programarActualizacion
            );


            window.removeEventListener(
                'scroll',
                programarActualizacion,
                true
            );


            window.visualViewport?.removeEventListener(
                'resize',
                programarActualizacion
            );


            window.visualViewport?.removeEventListener(
                'scroll',
                programarActualizacion
            );

        };

    }, [estado]);


    // CICLO DE VIDA DEL COMPONENTE

    useEffect(() => {

        montado.current = true;


        return () => {

            montado.current = false;

            sesion.current++;


            if (

                isNativePlatform &&

                !ocupado.current &&

                estadoRef.current !== 'inactivo'

            ) {

                void liberarRecursos().catch(console.error);

            }

        };

    }, []);


    // ESTADOS DERIVADOS

    const escaneando =
        estado === 'activo';

    const iniciando =
        estado === 'iniciando';

    const cerrando =
        estado === 'cerrando';


    const porcentajeZoom =

        rango && rango.max > rango.min

            ? (
                (zoom - rango.min) /
                (rango.max - rango.min)
            ) * 100

            : 0;


    // EXPORTAR FUNCIONALIDADES

    return {

        visorRef,

        estado,

        escaneando,

        iniciando,

        cerrando,

        resultado,

        error,

        permisoDenegado,

        rango,

        zoom,

        porcentajeZoom,

        tieneLinterna,

        linterna,

        abrirEscaner,

        cerrarEscaner,

        cambiarZoom,

        alternarLinterna,

        abrirAjustes

    };

}