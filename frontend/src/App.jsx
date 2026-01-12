import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import EmployeeCrud from './employeecrud'


function App() {
 

  return (
    <>
      <div>
       <h1 className="text-center mt-3">Gestion des Employés</h1>
      <EmployeeCrud/>
      </div>
      
    </>
  )
}

export default App
