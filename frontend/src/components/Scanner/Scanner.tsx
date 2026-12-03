import type { Ref } from 'react';

import type {
    EstadoEscaner
} from '../../types/scanner.types';


interface ScannerProps {

    estado: EstadoEscaner;

    visorRef: Ref<HTMLElement>;

}


const MENSAJES_ESTADO: Record<EstadoEscaner, string> = {

    inactivo: 'Cámara desactivada',

    iniciando: 'Iniciando cámara...',

    activo: 'Cámara activa',

    cerrando: 'Cerrando cámara...'

};


function Scanner({

    estado,

    visorRef

}: ScannerProps) {

    const activo = estado === 'activo';


    return (

        <section

            ref={visorRef}

            className={
                activo
                    ? 'scanner scanner--active'
                    : 'scanner scanner--inactive'
            }

            aria-label="Visor de la cámara"

        >

            {!activo && (

                <p>{MENSAJES_ESTADO[estado]}</p>

            )}

        </section>

    );

}

export default Scanner;