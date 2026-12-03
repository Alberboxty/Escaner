import { useEffect, useRef } from 'react';

import { useBarcodeScanner } from '../../hooks/useBarcodeScanner';

import { isNativePlatform } from '../../utils/platform';

import { copiarTexto } from '../../services/clipboard.service';

import type {
    BarcodeScannerProps,
    Resultado
} from '../../types/scanner.types';


import Scanner from './Scanner';

import ScannerActions from './ScannerActions';

import ZoomControl from './ZoomControl';

import TorchButton from './TorchButton';

import ScanResult from './ScanResult';

import Notice from './Notice';


function BarcodeScanner({

    onDetectar,

    mostrarResultado = true,

    cerrarAlDetectar = false

}: BarcodeScannerProps) {

    const scanner = useBarcodeScanner();


    const ultimoResultado =
        useRef<Resultado | null>(null);

    const cierrePendiente =
        useRef(false);


    // ENTREGAR RESULTADO AL COMPONENTE PADRE

    useEffect(() => {

        const resultado = scanner.resultado;

        if (!resultado) return;

        if (ultimoResultado.current === resultado) return;


        ultimoResultado.current = resultado;


        if (cerrarAlDetectar) {

            cierrePendiente.current = true;

        }


        onDetectar?.(resultado);

    }, [

        scanner.resultado,

        onDetectar,

        cerrarAlDetectar

    ]);


    // CERRAR AUTOMÁTICAMENTE LA CÁMARA

    useEffect(() => {

        if (scanner.estado === 'inactivo') {

            cierrePendiente.current = false;

            return;

        }


        if (!cierrePendiente.current) return;

        if (scanner.estado !== 'activo') return;


        cierrePendiente.current = false;

        void scanner.cerrarEscaner();

    }, [

        scanner.estado,

        scanner.resultado,

        scanner.cerrarEscaner

    ]);


    // COPIAR RESULTADO

    const copiarResultado = async () => {

        if (!scanner.resultado) return;


        try {

            await copiarTexto(
                scanner.resultado.valor
            );

        } catch (e) {

            console.error(
                'Error al copiar:',
                e
            );

        }

    };


    // COMPROBAR PLATAFORMA

    if (!isNativePlatform) {

        return (

            <Notice>

                <p>
                    Este escáner solo funciona dentro
                    de la aplicación nativa.
                </p>

            </Notice>

        );

    }


    // INTERFAZ DEL ESCÁNER

    return (

        <section className="barcode-scanner">

            <Scanner

                estado={scanner.estado}

                visorRef={scanner.visorRef}

            />


            <ScannerActions

                estado={scanner.estado}

                onAbrir={scanner.abrirEscaner}

                onCerrar={scanner.cerrarEscaner}

            />


            {scanner.permisoDenegado && (

                <Notice>

                    <p>
                        La aplicación necesita permiso
                        para acceder a la cámara.
                    </p>

                    <button

                        type="button"

                        className="btn"

                        onClick={scanner.abrirAjustes}

                    >

                        Abrir ajustes

                    </button>

                </Notice>

            )}


            {scanner.error && (

                <Notice variant="error">

                    {scanner.error}

                </Notice>

            )}


            {scanner.escaneando && (

                <section className="scanner-controls">

                    <ZoomControl

                        rango={scanner.rango}

                        zoom={scanner.zoom}

                        porcentajeZoom={scanner.porcentajeZoom}

                        onChange={scanner.cambiarZoom}

                    />


                    {scanner.tieneLinterna && (

                        <TorchButton

                            activa={scanner.linterna}

                            onToggle={scanner.alternarLinterna}

                        />

                    )}

                </section>

            )}


            {mostrarResultado && (

                <ScanResult

                    resultado={scanner.resultado}

                    onCopy={copiarResultado}

                />

            )}

        </section>

    );

}

export default BarcodeScanner;