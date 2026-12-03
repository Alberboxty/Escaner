import { Link } from 'react-router-dom';


function HomeView() {

    return (

        <main className="app">

            <header className="app__header">

                <h1>Inicio</h1>

                <p>
                    Aplicación de lectura de códigos QR
                    y códigos de barras.
                </p>

            </header>


            <section>

                <Link
                    to="/scanner"
                    className="btn"
                >
                    Ir al escáner
                </Link>

                <Link
                    to="/scanner-test"
                    className="btn"
                >
                    Ir al escáner de prueba
                </Link>

            </section>

        </main>

    );
}

export default HomeView;