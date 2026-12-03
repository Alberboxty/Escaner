import { Link } from 'react-router-dom';

import BarcodeScanner from '../components/Scanner/BarcodeScanner';


function ScannerView() {

    return (

        <main className="app">

            <header className="app__header">

                <h1>Escáner</h1>

                <p>
                    Escanea códigos QR y códigos de barras.
                </p>

            </header>

            <BarcodeScanner />

            <Link
                to="/"
                className="btn btn--secondary"
            >
                Volver al inicio
            </Link>

        </main>

    );
}

export default ScannerView;