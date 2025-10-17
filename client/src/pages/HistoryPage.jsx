// client/src/pages/HistoryPage.jsx
import React, { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';
import Sidebar from '../components/Sidebar';

export default function HistoryPage() {
  const { id } = useParams(); // homeId
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [histories, setHistories] = useState([]);
  const [homes, setHomes] = useState([]);
  const [home, setHome] = useState(null);
  const [showSearch, setShowSearch] = useState(false);
  const searchRef = useRef(null);
  const inputRef = useRef(null);
  const filteredHistories = histories.filter((h) =>
    h.lightName.toLowerCase().includes(searchTerm.toLowerCase())
  );
  // Derive unique matching names
const filteredNames = Array.from(
  new Set(
    histories
      .map((h) => h.lightName)
      .filter((name) =>
        name.toLowerCase().includes(searchTerm.toLowerCase())
      )
  )
);

const [highlightedIndex, setHighlightedIndex] = useState(-1);

// Handle keyboard navigation in dropdown
function handleKeyDown(e) {
  if (!filteredNames.length) return;

  if (e.key === "ArrowDown") {
    e.preventDefault();
    setHighlightedIndex((prev) =>
      prev < filteredNames.length - 1 ? prev + 1 : 0
    );
  } else if (e.key === "ArrowUp") {
    e.preventDefault();
    setHighlightedIndex((prev) =>
      prev > 0 ? prev - 1 : filteredNames.length - 1
    );
  } else if (e.key === "Enter" && highlightedIndex >= 0) {
    e.preventDefault();
    handleSelect(filteredNames[highlightedIndex]);
  }
}

// When a name is selected
function handleSelect(name) {
  setSearchTerm(name);
  setShowSearch(false);
  setHighlightedIndex(-1);
}


  useEffect(() => {
    const u = JSON.parse(localStorage.getItem('user') || 'null');
    if (!u) navigate('/login');
    else setUser(u);
  }, []);


  useEffect(() => {
    if (!id) return;
    async function fetchHistory() {
      try {
        const res = await api.get(`/homes/${id}/history`);
        setHistories(res.data.items || []);
        localStorage.setItem('lastHomeId', id); 
      } catch (err) {
        console.error('Failed to load history:', err);
      }
    }
    fetchHistory();
  }, [id]);

  useEffect(() => {
       async function fetchHomes() {
         const res = await api.get('/homes');
         setHomes(res.data);
       }
       fetchHomes();
     }, []);
     
useEffect(() => {
  if (homes.length > 0 && id) {
    const currentHome = homes.find((h) => h._id === id);
    setHome(currentHome || null);
  }
}, [homes,id]);

// Close search box when clicking outside
   useEffect(() => {
    function handleClickOutside(event) {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSearch(false);
        setSearchTerm(""); // clear search
      }
    }

    function handleEsc(event) {
      if (event.key === "Escape") {
        setShowSearch(false);
        setSearchTerm(""); // clear search
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [setSearchTerm]);

 
  if (!user) return null;

  return (
        <div className='history slide-up'>
             <header className="main-header-history">
            <button className="btn outline" onClick={() => navigate('/dashboard')}>Back</button>
            <h2 style={{marginLeft:"680px"}}>{home ? `${home.name} - History` : 'History'}</h2>
          <div style={{ position: "relative" }} ref={searchRef}>
  {/* Search Icon */}
  <i
    className="fa-solid fa-magnifying-glass"
    style={{ cursor: "pointer", fontSize: "20px", marginLeft: "500px" }}
    onClick={() => {
      setShowSearch((prev) => {
        const newState = !prev;
        if (!prev) setTimeout(() => inputRef.current?.focus(), 0);
        return newState;
      });
    }}
  ></i>

  {/* Search Input */}
  <div className={`search-container ${showSearch ? "show" : ""}`}>
    <input
      ref={inputRef}
      type="text"
      placeholder="Search by light name..."
      value={searchTerm}
      onChange={(e) => setSearchTerm(e.target.value)}
      onKeyDown={(e) => handleKeyDown(e)} // 👈 handle arrow & enter keys
      className="search-input"
    />

    {/* Dropdown of matching lights */}
    {searchTerm && filteredNames.length > 0 && (
      <ul className="search-dropdown">
        {filteredNames.map((name, index) => (
          <li
            key={name}
            className={`dropdown-item ${
              index === highlightedIndex ? "highlighted" : ""
            }`}
            onClick={() => handleSelect(name)}
          >
            {name}
          </li>
        ))}
      </ul>
    )}
  </div>
</div>

          </header>
        
        <main className="main-history">
            <Sidebar variant="history"
                user={user} 
                homes={homes} 
                selectedHomeId={id}
                onHomeClick={(id) => navigate(`/history/${id}`) }
                />

          <section className="history-table">
            {histories.length === 0 ? (
              <h3 className="history-muted">No history found for this home.</h3>
            ) : (
              <table className="h-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Email</th>
                    <th>Light</th>
                    <th>Action</th>
                    <th>Time</th>
                  </tr>
                </thead>
                <tbody>
                   {filteredHistories.length > 0 ? (
            filteredHistories.map((h) => (
              <tr key={h._id}>
                <td className="border p-2">{h.userName}</td>
                <td className="border p-2">{h.userEmail}</td>
                <td className="border p-2">{h.lightName}</td>
                <td className="border p-2">
                  {(h.action === "on" ? "off" : "on")} → {h.action}
                </td>
                 <td>
                        {new Date(h.createdAt).toLocaleTimeString('en-GB', {
                            year: 'numeric',
                            month: '2-digit',
                            day: '2-digit',
                            hour: '2-digit',
                            minute: '2-digit',
                            second: '2-digit',
                            hour12: false,
                        })}
                    </td>  
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="4" className="text-center p-2">
                No results found
              </td>
            </tr>
          )}     
                </tbody>
              </table>
            )}
          </section>
        </main>
      </div>
    
  );
}
