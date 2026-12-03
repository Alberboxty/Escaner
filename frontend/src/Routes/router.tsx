import { createBrowserRouter } from 'react-router-dom';

import HomeView from '../Pages/HomeView';
import ScannerView from '../Pages/ScannerView';
import ScannerTestView from '../Pages/ScannerTestView';


const router = createBrowserRouter([

    {
        path: '/',
        element: <HomeView />
    },

    {
        path: '/scanner',
        element: <ScannerView />
    },

    {
        path: '/scanner-test',
        element: <ScannerTestView />
    }

]);


export default router;