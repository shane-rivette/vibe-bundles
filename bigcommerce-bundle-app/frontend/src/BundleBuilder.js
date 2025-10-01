import React, { useState, useEffect } from "react";
import axios from "axios";

export default function BundleBuilder() {
  const [products, setProducts] = useState([]);
  const [bundle, setBundle] = useState([]);

  useEffect(() => {
    axios.get("http://localhost:3001/api/products").then(res => setProducts(res.data));
  }, []);

  const addToBundle = (product) => {
    setBundle([...bundle, product]);
  };

  const saveBundle = () => {
    axios.post("http://localhost:3001/api/bundle", {
      name: `Bundle of ${bundle.length} products`,
      components: bundle
    }).then(() => alert("✅ Bundle created!"));
  };

  return (
    <div>
      <h2>Catalog Products</h2>
      <ul>
        {products.map(p => (
          <li key={p.id}>
            {p.name} - ${p.price} 
            <button onClick={() => addToBundle(p)}>Add</button>
          </li>
        ))}
      </ul>

      <h3>Bundle</h3>
      <ul>
        {bundle.map(p => <li key={p.id}>{p.name}</li>)}
      </ul>
      <button onClick={saveBundle}>Save Bundle</button>
    </div>
  );
}