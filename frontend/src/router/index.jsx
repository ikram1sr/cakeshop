
import {createBrowserRouter} from "react-router-dom";
import Layout from "../layouts/Layout.jsx";
import Home from "../components/Home.jsx";
import OrderForm from "../components/OrderForm.jsx";
import Login from "../components/Login.jsx";
import DashBoard from "../components/DashBoard.jsx";
import DashboardLayout from "../layouts/DashboardLayout.jsx";
import Orders from "../components/Orders.jsx";


export const router = createBrowserRouter([


    { element : <Layout/>,
    children : [           
         {
            path :'/' ,
            element : <Home/>
        },
        {
            path :'/order' ,
            element : <OrderForm/>
        },
        {
            path :'/login' ,
            element : <Login/>
        },
        {
            path :'*' ,
            element : <p>Not Found</p>
        },
    ]} ,
    { element : <DashboardLayout/>,
    children : [           
        {
            path :'/admin/dashboard' ,
            element : <DashBoard/>
        },
        {
            path :'/admin/orders' ,
            element : <Orders/>
        },
        {
            path :'*' ,
            element : <p>Not Found</p>
        },
    ]} ,
])
