import React, {useState, useEffect} from 'react';
import axios from 'axios';
import {toast, ToastContainer} from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css'; 
import 'bootstrap/dist/css/bootstrap.min.css';

const EmployeeCrud = () => {
const [employees, setEmployees] = useState([]); 
const [employee, setEmployee] = useState({
    Name: '',
    MobileNumber: '' , 
    Department:'',
    Salary: ''
});

const [editing, setEditing] = useState(false);
const [employeeld, setEmployeeId] = useState(null);

const API_URL = "http://localhost:5000/api/employees"


useEffect(() => { fetchEmployees();
}, [])

const fetchEmployees = async () => {
    try{
        const response = await axios.get(API_URL);
        console.log(response);
        setEmployees (response.data.empData);
    }
catch(error)
{
    console.log(error);
    toast.error("Erreur lors du chargement des employés");
}
}

const addEmployee = async () => {
    if (!employee.Name || !employee.MobileNumber || !employee.Department || !employee.Salary) {
      toast.error("Tous les champs sont requis");
      return;
    }

    try {
      await axios.post(API_URL, employee);
      toast.success("Employé ajouté avec succès");
      setEmployee({ Name: "", MobileNumber: "", Department: "", Salary: "" });
      fetchEmployees();
    } catch (error) {
      console.error(error);
      toast.error("Erreur lors de l'ajout");
    }
  };

 // Supprimer employé
  const deleteEmployee = async (id) => {
    if (!window.confirm("Voulez-vous vraiment supprimer cet employé ?")) return;

    try {
      await axios.delete(`${API_URL}/${id}`);
      toast.success("Employé supprimé avec succès");
      fetchEmployees(); // recharger la liste
    } catch (error) {
      console.error(error);
      toast.error("Erreur lors de la suppression");
    }
  };
 // Charger données dans le formulaire pour édition
  const startEdit = (emp) => {
    setEmployee({
      Name: emp.Name,
      MobileNumber: emp.MobileNumber,
      Department: emp.Department,
      Salary: emp.Salary
    });
    setEmployeeId(emp.ID);
    setEditing(true);
  };

  // Enregistrer modification
  const updateEmployee = async () => {
    try {
      await axios.put(`${API_URL}/${employeeld}`, employee);
      toast.success("Employé mis à jour !");
      setEditing(false);
      setEmployee({ Name: "", MobileNumber: "", Department: "", Salary: "" });
      fetchEmployees();
    } catch (error) {
      console.error(error);
      toast.error("Erreur lors de la mise à jour");
    }
  };

return (
    <div className="container mt-5">
      <ToastContainer />
      <h2 className="text-center mb-4">Liste des Employés</h2>
            {/* Formulaire ajout employé */}
      <div className="card p-3 mb-4">
        <h4>{editing ? "Modifier Employé" : "Ajouter un Employé"}</h4>
        <input
          type="text"
          className="form-control mb-2"
          placeholder="Nom"
          value={employee.Name}
          onChange={(e) => setEmployee({ ...employee, Name: e.target.value })}
        />
        <input
          type="text"
          className="form-control mb-2"
          placeholder="Mobile"
          value={employee.MobileNumber}
          onChange={(e) =>
            setEmployee({ ...employee, MobileNumber: e.target.value })
          }
        />
        <input
          type="text"
          className="form-control mb-2"
          placeholder="Département"
          value={employee.Department}
          onChange={(e) =>
            setEmployee({ ...employee, Department: e.target.value })
          }
        />
        <input
          type="number"
          className="form-control mb-2"
          placeholder="Salaire"
          value={employee.Salary}
          onChange={(e) =>
            setEmployee({ ...employee, Salary: e.target.value })
          }
        />

        {editing ? (
          <div>
            <button className="btn btn-success me-2" onClick={updateEmployee}>
              Sauvegarder
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => {
                setEditing(false);
                setEmployee({ Name: "", MobileNumber: "", Department: "", Salary: "" });
              }}
            >
              Annuler
            </button>
          </div>
        ) : (
          <button className="btn btn-primary" onClick={addEmployee}>
            Ajouter
          </button>
        )}
      </div>
      {/* Tableau des employés */}
      <table className="table table-striped table-bordered">
        <thead className="thead-dark">
          <tr>
            <th>ID</th>
            <th>Nom</th>
            <th>Mobile</th>
            <th>Département</th>
            <th>Salaire</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {employees && employees.length > 0 ? (
            employees.map((emp) => (
              <tr key={emp.ID}>
                <td>{emp.ID}</td>
                <td>{emp.Name}</td>
                <td>{emp.MobileNumber}</td>
                <td>{emp.Department}</td>
                <td>{emp.Salary}</td>
                <td>
                  <button
                    className="btn btn-warning btn-sm me-2"
                    onClick={() => startEdit(emp)}
                  >
                    Éditer
                  </button>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => deleteEmployee(emp.ID)}
                  >
                    Supprimer
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="5" className="text-center">
                Aucun employé trouvé
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
export default EmployeeCrud;