import type {
    EstadoEscaner
} from '../../types/scanner.types';


interface ScannerActionsProps {

    estado: EstadoEscaner;

    onAbrir: () => void;

    onCerrar: () => void;

}


function ScannerActions({
    estado,
    onAbrir,
    onCerrar
}: ScannerActionsProps) {

    const activo = estado === 'activo';

    const ocupado =
        estado === 'iniciando' ||
        estado === 'cerrando';


    return (

        <section className="scanner-actions">

            <button
                type="button"
                className={
                    activo
                        ? 'btn btn--danger'
                        : 'btn'
                }
                disabled={ocupado}
                onClick={activo ? onCerrar : onAbrir}
            >

                {estado === 'iniciando'
                    ? 'Iniciando...'
                    : estado === 'cerrando'
                        ? 'Cerrando...'
                        : activo
                            ? 'Cerrar escáner'
                            : 'Abrir escáner'
                }

            </button>

        </section>

    );
}

export default ScannerActions;