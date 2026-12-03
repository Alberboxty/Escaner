import { RouterProvider } from 'react-router-dom';

import router from './Routes/router';

import './assets/scss/app.scss';


function App() {

    return (
        <RouterProvider router={router} />
    );
}

export default App;