import { useState } from 'react';

import BarcodeScanner from '../components/Scanner/BarcodeScanner';

import type { Resultado } from '../types/scanner.types';


function ScannerTestView() {

    const [codigo, setCodigo] = useState('');

    const [mostrarEscaner, setMostrarEscaner] = useState(false);


    const recibirCodigo = (resultado: Resultado) => {

        setCodigo(resultado.valor);

        setMostrarEscaner(false);

    };


    return (

        <main className="app">

            <header className="app__header">

                <h1>Prueba de escáner</h1>

                <p>
                    Introduce un código manualmente
                    o utiliza la cámara.
                </p>

            </header>


            <section>

                <label htmlFor="codigo">
                    Código del artículo
                </label>


                <input
                    id="codigo"
                    type="text"
                    value={codigo}
                    onChange={(e) => setCodigo(e.target.value)}
                    placeholder="Código del artículo"
                />


                <button
                    type="button"
                    className="btn"
                    onClick={() => setMostrarEscaner(!mostrarEscaner)}
                >

                    {mostrarEscaner
                        ? 'Ocultar escáner'
                        : 'Escanear código'
                    }

                </button>

            </section>


            {mostrarEscaner && (

                <BarcodeScanner
                    mostrarResultado={false}
                    cerrarAlDetectar={true}
                    onDetectar={recibirCodigo}
                />

            )}

        </main>

    );
}

export default ScannerTestView;