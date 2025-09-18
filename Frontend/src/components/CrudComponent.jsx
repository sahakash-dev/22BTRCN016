import React, { useEffect, useState } from "react";
import axios from "axios";

const API_URL = "http://localhost:5000/api/items"; 

function CrudComponent() {
  const [items, setItems] = useState([]);
  const [newItem, setNewItem] = useState("");
  const [editing, setEditing] = useState(null);
  const [editText, setEditText] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      setError("");
      const res = await axios.get(API_URL);
      setItems(res.data);
    } catch (err) {
      setError("Failed to fetch items.");
      console.error(err);
    }
  };

  const addItem = async () => {
    if (!newItem.trim()) return;
    try {
      setError("");
      await axios.post(API_URL, { name: newItem });
      setNewItem("");
      fetchItems();
    } catch (err) {
      setError("Failed to add item.");
      console.error(err);
    }
  };

  const deleteItem = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
      fetchItems();
    } catch (err) {
      console.error(err);
    }
  };

  const updateItem = async (id) => {
    try {
      await axios.put(`${API_URL}/${id}`, { name: editText });
      setEditing(null);
      setEditText("");
      fetchItems();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div>
      <h2>Item List</h2>
      {error && <div style={{ color: "red" }}>{error}</div>}
      <input
        type="text"
        placeholder="Enter new item"
        value={newItem}
        onChange={(e) => setNewItem(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") addItem();
        }}
      />
      <button onClick={addItem} disabled={!newItem.trim()}>
        Add
      </button>

      <ul>
        {items.map((item) => (
          <li key={item._id}>
            {editing === item._id ? (
              <>
                <input
                  type="text"
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                />
                <button onClick={() => updateItem(item._id)}>Save</button>
                <button onClick={() => setEditing(null)}>Cancel</button>
              </>
            ) : (
              <>
                {item.name}
                <button
                  onClick={() => {
                    setEditing(item._id);
                    setEditText(item.name);
                  }}
                >
                  Edit
                </button>
                <button onClick={() => deleteItem(item._id)}>Delete</button>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default CrudComponent;
