import React, { useEffect, useState } from "react";
import { Routes, Route, Navigate, NavLink, useNavigate } from "react-router-dom";
import { Sprout, LayoutDashboard, Tractor, Wheat, CloudSun, Bug, ShoppingBasket, MessageCircle, ShieldCheck, LogOut, Menu, Plus, Trash2, Pencil, Leaf, Droplets, MapPin, Users, Sun, X } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import api from "./api";

function Auth({ mode }) {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();
  async function submit(e) {
    e.preventDefault(); setError("");
    try {
      const { data } = await api.post(`/auth/${mode}`, form);
      localStorage.setItem("agriToken", data.token);
      localStorage.setItem("agriUser", JSON.stringify(data.user));
      navigate("/");
    } catch (err) { setError(err.response?.data?.message || "Unable to connect to server."); }
  }
  return <div className="auth-page"><div className="auth-card"><div className="brand large"><Sprout/> AgriTech</div><h1>{mode === "login" ? "Welcome back" : "Create your account"}</h1><p>Smart tools for better farming decisions.</p>
    <form onSubmit={submit}>{mode === "register" && <input placeholder="Full name" required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/>}<input type="email" placeholder="Email address" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/><input type="password" placeholder="Password (minimum 6 characters)" required minLength="6" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/>{error && <div className="error">{error}</div>}<button className="primary full">{mode === "login" ? "Login" : "Register"}</button></form>
    <p className="switch">{mode === "login" ? "New to AgriTech?" : "Already have an account?"} <a href={mode === "login" ? "/register" : "/login"}>{mode === "login" ? "Create account" : "Login"}</a></p>
  </div></div>;
}

function Protected({ children }) { return localStorage.getItem("agriToken") ? children : <Navigate to="/login"/>; }

function Layout() {
  const [user] = useState(() => JSON.parse(localStorage.getItem("agriUser") || "{}"));
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const links = [
    ["/", "Dashboard", LayoutDashboard], ["/farms", "My Farms", Tractor], ["/crops", "Crop Monitoring", Wheat],
    ["/weather", "Weather", CloudSun], ["/alerts", "Pest & Farm Alerts", Bug], ["/resources", "Resources & Orders", ShoppingBasket],
    ["/community", "Expert & Community", MessageCircle], ...(user.role === "admin" ? [["/admin","Admin Panel",ShieldCheck]] : [])
  ];
  function logout(){localStorage.removeItem("agriToken");localStorage.removeItem("agriUser");navigate("/login");}
  return <div className="app-shell"><aside className={open?"sidebar show":"sidebar"}><div className="brand"><Sprout/> AgriTech</div><div className="side-caption">FARM MANAGEMENT</div>{links.map(([path,label,Icon])=><NavLink end to={path} onClick={()=>setOpen(false)} className={({isActive})=>isActive?"nav-item active":"nav-item"} key={path}><Icon size={18}/>{label}</NavLink>)}<div className="side-bottom"><div className="user-mini"><div className="avatar">{(user.name||"F")[0].toUpperCase()}</div><div><b>{user.name||"Farmer"}</b><small>{user.role||"farmer"}</small></div></div><button className="logout" onClick={logout}><LogOut size={17}/> Logout</button></div></aside>
    <main className="main"><header className="topbar"><button className="menu-btn" onClick={()=>setOpen(!open)}><Menu/></button><div><span className="muted">Good day,</span> <b>{user.name||"Farmer"}</b></div><div className="top-tag"><Leaf size={16}/> Grow smarter</div></header><div className="content"><Routes>
      <Route path="/" element={<Dashboard/>}/><Route path="/farms" element={<Farms/>}/><Route path="/crops" element={<Crops/>}/><Route path="/weather" element={<Weather/>}/><Route path="/alerts" element={<Alerts/>}/><Route path="/resources" element={<Resources/>}/><Route path="/community" element={<Community/>}/><Route path="/admin" element={<Admin/>}/>
    </Routes></div><footer>© 2026 AgriTech · Empowering farmers through digital technology</footer></main></div>;
}

function Heading({eyebrow,title,desc,action}) { return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{desc}</p></div>{action}</div>; }
function Stat({icon:Icon,label,value,note}) { return <div className="stat-card"><div className="stat-icon"><Icon size={21}/></div><div><span>{label}</span><h2>{value}</h2><small>{note}</small></div></div>; }
function Dashboard(){
 const [stats,setStats]=useState({farms:0,crops:0,orders:0,communityPosts:0});
 const [crops,setCrops]=useState([]);
 useEffect(()=>{api.get("/dashboard").then(r=>setStats(r.data)).catch(()=>{});api.get("/crops").then(r=>setCrops(r.data)).catch(()=>{});},[]);
 const chart=[{name:"Jan",crops:2},{name:"Feb",crops:3},{name:"Mar",crops:4},{name:"Apr",crops:3},{name:"May",crops:5},{name:"Jun",crops:crops.length}];
 return <><Heading eyebrow="OVERVIEW" title="Farm Dashboard" desc="A quick look at your farm activities and resources."/>
 <div className="stats-grid"><Stat icon={Tractor} label="My Farms" value={stats.farms} note="Farm profiles"/><Stat icon={Wheat} label="Active Crops" value={stats.crops} note="Crop records"/><Stat icon={ShoppingBasket} label="Orders" value={stats.orders} note="Resource orders"/><Stat icon={Users} label="Community posts" value={stats.communityPosts} note="Shared discussions"/></div>
 <div className="dashboard-grid"><section className="panel"><div className="panel-title"><div><h3>Crop activity</h3><p>Sample monthly crop records</p></div><span className="pill">This year</span></div><div className="chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={chart}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="name"/><YAxis allowDecimals={false}/><Tooltip/><Bar dataKey="crops" fill="#258653" radius={[6,6,0,0]}/></BarChart></ResponsiveContainer></div></section>
 <section className="panel welcome"><div className="welcome-icon"><Sun size={25}/></div><h3>Make every season count</h3><p>Keep your farm details and crop records updated to make better day-to-day decisions.</p><NavLink to="/farms" className="text-link">Set up your farm →</NavLink></section></div>
 <section className="panel"><div className="panel-title"><div><h3>Getting started</h3><p>Complete these steps to set up your workspace.</p></div></div><div className="steps"><div><span>01</span><b>Create a farm profile</b><NavLink to="/farms">Open farms →</NavLink></div><div><span>02</span><b>Add your crops</b><NavLink to="/crops">Track crops →</NavLink></div><div><span>03</span><b>Check weather and alerts</b><NavLink to="/weather">View weather →</NavLink></div></div></section></>;
}

function DataPage({kind}){
 const config=kind==="farms"?{title:"My Farms",desc:"Create and manage your farm profiles.",endpoint:"farms",fields:[["name","Farm name"],["location","Location"],["size","Farm size (acres)"],["soilType","Soil type"]],headers:["Farm","Location","Size (acres)","Soil type"]}:{title:"Crop Monitoring",desc:"Keep track of crops growing on your farms.",endpoint:"crops",fields:[["name","Crop name"],["farm","Farm name"],["area","Area (acres)"],["plantedOn","Planting date"]],headers:["Crop","Farm","Area (acres)","Planted on"]};
 const [items,setItems]=useState([]),[form,setForm]=useState({}),[editing,setEditing]=useState(null),[error,setError]=useState("");
 async function load(){try{setItems((await api.get("/"+config.endpoint)).data);}catch(e){setError("Could not load records.");}}
 useEffect(()=>{load();},[]);
 async function save(e){e.preventDefault();try{if(editing) await api.put(`/${config.endpoint}/${editing}`,form);else await api.post("/"+config.endpoint,form);setForm({});setEditing(null);setError("");load();}catch(e){setError(e.response?.data?.message||"Please check your details.");}}
 async function remove(id){if(confirm("Delete this record?")){await api.delete(`/${config.endpoint}/${id}`);load();}}
 function edit(item){setEditing(item._id);setForm(Object.fromEntries(config.fields.map(([k])=>[k,item[k]??""])));}
 return <><Heading eyebrow="MANAGEMENT" title={config.title} desc={config.desc}/><div className="two-col"><section className="panel"><h3>{editing?"Update record":"Add new record"}</h3><form className="stack-form" onSubmit={save}>{config.fields.map(([key,label])=><label key={key}>{label}<input required type={["size","area"].includes(key)?"number":key==="plantedOn"?"date":"text"} value={form[key]||""} onChange={e=>setForm({...form,[key]:e.target.value})}/></label>)}{error&&<div className="error">{error}</div>}<button className="primary"><Plus size={16}/>{editing?"Save changes":"Add record"}</button>{editing&&<button type="button" className="secondary" onClick={()=>{setEditing(null);setForm({});}}>Cancel</button>}</form></section>
 <section className="panel"><h3>Saved records <span className="count">{items.length}</span></h3>{items.length===0?<div className="empty">No records yet. Add your first one.</div>:<div className="table-wrap"><table><thead><tr>{config.headers.map(h=><th key={h}>{h}</th>)}<th>Actions</th></tr></thead><tbody>{items.map(item=><tr key={item._id}>{config.fields.map(([k])=><td key={k}>{item[k]}</td>)}<td><button className="icon-btn" onClick={()=>edit(item)} title="Edit"><Pencil size={16}/></button><button className="icon-btn danger" onClick={()=>remove(item._id)} title="Delete"><Trash2 size={16}/></button></td></tr>)}</tbody></table></div>}</section></div></>;
}
function Farms(){return <DataPage kind="farms"/>} function Crops(){return <DataPage kind="crops"/>}

function Weather(){
 const [data,setData]=useState(null),[error,setError]=useState("");
 useEffect(()=>{api.get("/weather").then(r=>setData(r.data)).catch(()=>setError("Weather service could not be reached. Check your internet connection."));},[]);
 const c=data?.current;
 return <><Heading eyebrow="WEATHER" title="Weather Forecast" desc="Current conditions and a short forecast for the default location (Palwal region)."/>{error&&<div className="error">{error}</div>}{c?<><div className="weather-hero"><div><div className="eyebrow light">CURRENT CONDITIONS</div><h2>{Math.round(c.temperature_2m)}°C</h2><p>Temperature · {c.relative_humidity_2m}% humidity</p></div><CloudSun size={76}/></div><div className="stats-grid"><Stat icon={Droplets} label="Precipitation" value={`${c.precipitation} mm`} note="Current"/><Stat icon={CloudSun} label="Wind speed" value={`${c.wind_speed_10m} km/h`} note="Current"/><Stat icon={Sun} label="Humidity" value={`${c.relative_humidity_2m}%`} note="Current"/></div><section className="panel"><h3>7-day forecast</h3><div className="forecast">{data.daily.time.map((day,i)=><div className="forecast-day" key={day}><b>{new Date(day).toLocaleDateString("en-IN",{weekday:"short"})}</b><CloudSun/><strong>{Math.round(data.daily.temperature_2m_max[i])}°</strong><small>{Math.round(data.daily.temperature_2m_min[i])}° min</small><small>{data.daily.precipitation_probability_max[i]}% rain</small></div>)}</div></section></>:!error&&<div className="panel">Loading weather information…</div>}</>;
}
function Alerts(){const [items,setItems]=useState([]);useEffect(()=>{api.get("/alerts").then(r=>setItems(r.data)).catch(()=>{});},[]);return <><Heading eyebrow="FIELD UPDATES" title="Pest & Farm Alerts" desc="Practical reminders and alerts to help protect your crops."/><div className="alert-list">{items.map(a=><div className="panel alert-card" key={a._id}><div className="alert-symbol"><Bug/></div><div><span className="pill">{a.type}</span><h3>{a.title}</h3><p>{a.message}</p><small>{new Date(a.createdAt).toLocaleDateString()}</small></div></div>)}</div><p className="hint">These are general educational alerts. Confirm pest identification and treatment with a local agriculture expert before applying chemicals.</p></>}

function Resources(){const [orders,setOrders]=useState([]),[form,setForm]=useState({item:"Seeds",quantity:1}),[msg,setMsg]=useState("");async function load(){try{setOrders((await api.get("/orders")).data);}catch{}}useEffect(()=>{load();},[]);async function add(e){e.preventDefault();try{await api.post("/orders",form);setMsg("Order request saved.");load();}catch{setMsg("Could not save order.");}}return <><Heading eyebrow="SUPPLIES" title="Resources & Orders" desc="Request farm supplies and follow the status of your orders."/><div className="two-col"><section className="panel"><h3>New resource request</h3><form className="stack-form" onSubmit={add}><label>Resource<select value={form.item} onChange={e=>setForm({...form,item:e.target.value})}>{["Seeds","Organic fertilizer","Compost","Irrigation equipment","Crop protection supplies","Tools"].map(x=><option>{x}</option>)}</select></label><label>Quantity<input type="number" min="1" required value={form.quantity} onChange={e=>setForm({...form,quantity:Number(e.target.value)})}/></label><button className="primary">Submit request</button>{msg&&<p className="success">{msg}</p>}</form></section><section className="panel"><h3>My orders</h3>{orders.length===0?<div className="empty">No orders submitted yet.</div>:orders.map(o=><div className="order-row" key={o._id}><div><b>{o.item}</b><small>Quantity: {o.quantity}</small></div><span className="pill">{o.status}</span></div>)}</section></div></>}

function Community(){const [posts,setPosts]=useState([]),[form,setForm]=useState({title:"",message:""}),[msg,setMsg]=useState("");async function load(){try{setPosts((await api.get("/community")).data);}catch{}}useEffect(()=>{load();},[]);async function submit(e){e.preventDefault();try{await api.post("/community",form);setForm({title:"",message:""});setMsg("Your discussion has been posted.");load();}catch{setMsg("Could not publish post.");}}return <><Heading eyebrow="LEARN TOGETHER" title="Expert & Community" desc="Ask questions and share farming experiences with the community."/><div className="two-col"><section className="panel"><h3>Start a discussion</h3><form className="stack-form" onSubmit={submit}><label>Topic<input required value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="e.g. Best time to sow wheat"/></label><label>Message<textarea rows="5" required value={form.message} onChange={e=>setForm({...form,message:e.target.value})} placeholder="Write your question or advice…"/></label><button className="primary">Publish post</button>{msg&&<p className="success">{msg}</p>}</form></section><section className="panel"><h3>Community discussions</h3>{posts.length===0?<div className="empty">Be the first to start a discussion.</div>:posts.map(p=><article className="post" key={p._id}><div className="post-avatar">{(p.author||"F")[0]}</div><div><b>{p.title}</b><p>{p.message}</p><small>By {p.author} · {new Date(p.createdAt).toLocaleDateString()}</small></div></article>)}</section></div></>}

function Admin(){const [stats,setStats]=useState(null),[users,setUsers]=useState([]),[error,setError]=useState("");useEffect(()=>{Promise.all([api.get("/admin/stats"),api.get("/admin/users")]).then(([a,b])=>{setStats(a.data);setUsers(b.data)}).catch(e=>setError(e.response?.data?.message||"Admin access required."));},[]);return <><Heading eyebrow="ADMINISTRATION" title="Admin Dashboard" desc="Overview of registered users and platform records."/>{error?<div className="error">{error}</div>:stats?<><div className="stats-grid"><Stat icon={Users} label="Users" value={stats.users} note="Registered accounts"/><Stat icon={Tractor} label="Farms" value={stats.farms} note="Farm profiles"/><Stat icon={Wheat} label="Crops" value={stats.crops} note="Crop records"/><Stat icon={ShoppingBasket} label="Orders" value={stats.orders} note="Resource requests"/></div><section className="panel"><h3>Registered users</h3><div className="table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Role</th></tr></thead><tbody>{users.map(u=><tr key={u._id}><td>{u.name}</td><td>{u.email}</td><td>{u.role}</td></tr>)}</tbody></table></div></section></>:<div className="panel">Loading…</div>}</>}

export default function App(){return <Routes><Route path="/login" element={<Auth mode="login"/>}/><Route path="/register" element={<Auth mode="register"/>}/><Route path="/*" element={<Protected><Layout/></Protected>}/></Routes>;}