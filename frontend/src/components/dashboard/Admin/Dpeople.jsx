import DLayout from '../../../layouts/DLayout'
import React, { useState, useEffect } from 'react';
import api from '../../../api/client';

const Dpeople = () => {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const result = await api.get("/api/user/getallusers");


        setUsers(result.data);
      } catch (error) {
        console.error("Error fetching users:", error);
      }
    };

    fetchUsers();
  }, []); // run only once when component mounts

  return (
    <div>
      <h1>Dashboard</h1>
      <ul>
        {users.map((u, i) => (
          <li key={i}>{u.name}</li>
        ))}
      </ul>
    </div>
  );
};

export default Dpeople;