// ---------- LOGIN ----------
const loginForm=document.getElementById("loginForm");
loginForm.addEventListener("submit",function(e){
  e.preventDefault();
  document.getElementById("loginPage").style.display="none";
  document.body.style.display="block";
  document.body.style.justifyContent="initial";
  document.body.style.alignItems="initial";
  document.body.style.height="auto";
  document.getElementById("bookingPage").style.display="block";
});

// ---------- BOOKING ----------
const DAYS=["Monday","Tuesday","Wednesday","Thursday","Friday"];
const SLOTS=[
  "8.15-9.05","9.05-9.55","10.10-11.00","11.00-11.50",
  "11.50-12.40","1.30-2.15","2.15-3.00","3.00-3.45"
];

// Known lab rooms
const LAB_ROOMS=["NP LAB","FSWD LAB","SEC LAB","DB LAB"];

// Sample timetable (simplified — add more as needed)
const TIMETABLE=[
  {name:"V IT", room:"1201", schedule:{
    Monday:["UIUX","","FSWD","","","MA","UIUX","DCN"],
    Tuesday:["FSWD","NP LAB","NP LAB","FSWD LAB","UIUX","AIMLT","COUN","AIMLT"],
    Wednesday:["AT","UIUX","DCN","AIMLT","NP LAB","FSWD LAB","",""],
    Thursday:["MA","FSWD","MA","DCN","FSWD","MP","",""],
    Friday:["TT","FSWD","EDA","EDA","MA","DCN","EDA","EDA"]
  }},
  {name:"III IT", room:"4501", schedule:{
    Monday:["DSA(L)","","","","DSA(L)","CSD-I","",""],
    Tuesday:["AT","OOPJ","FAIML","DM","DPCO","DPCO(L)","",""],
    Wednesday:["DPCO","CN","DSA","OOPJ","DM","CN","FAIML(L)",""],
    Thursday:["TT","DSA","DPCO","COUN","DSA","DM","OOPJ(L)",""],
    Friday:["CN","DM","OOP","DM","DPCO","FAIML","OOPJ(L)",""]
  }}
];

const STORAGE_KEY="roomBookings";
function getBookings(){return JSON.parse(localStorage.getItem(STORAGE_KEY)||"[]");}
function saveBookings(b){localStorage.setItem(STORAGE_KEY,JSON.stringify(b));}

// Compute free rooms & labs
function computeFreeRooms(day,slotIdx){
  const free=[];
  const occupiedLabs=new Set();

  TIMETABLE.forEach(sec=>{
    const cell=sec.schedule[day][slotIdx]||"";
    if(!cell.trim()){
      free.push({section:sec.name,room:sec.room,reason:"Empty"});
    } else if(/LAB/i.test(cell)){
      free.push({section:sec.name,room:sec.room,reason:"In Lab"});
      LAB_ROOMS.forEach(lab=>{
        if(cell.includes(lab)){ occupiedLabs.add(lab); }
      });
    }
  });

  // Add free labs (those not occupied this slot)
  LAB_ROOMS.forEach(lab=>{
    if(!occupiedLabs.has(lab)){
      free.push({section:"LAB",room:lab,reason:"Lab Free"});
    }
  });

  return free;
}

// DOM elements
const daySel=document.getElementById("daySelect");
const slotSel=document.getElementById("slotSelect");
const freeArea=document.getElementById("freeRoomsArea");
const bookArea=document.getElementById("bookingsArea");
const noFree=document.getElementById("noFree");

// Fill dropdowns
DAYS.forEach(d=>daySel.add(new Option(d,d)));
SLOTS.forEach((s,i)=>slotSel.add(new Option(s,i)));
daySel.value="Monday"; slotSel.value="0";

function renderFree(){
  const day=daySel.value, idx=Number(slotSel.value);
  const free=computeFreeRooms(day,idx);
  freeArea.innerHTML=""; const bookings=getBookings();
  if(free.length===0){noFree.style.display="block";return;}
  noFree.style.display="none";
  free.forEach(room=>{
    const id=`${day}_${idx}_${room.room}`;
    const booked=bookings.find(b=>b.id===id);
    const div=document.createElement("div");
    div.className="room";
    div.innerHTML=`<div><strong>${room.room}</strong><br><small>${room.reason}</small></div>
    <div>${booked?`<button class="btn-cancel" data-id="${id}">Cancel</button>`:`<button class="btn-book" data-id="${id}" data-room="${room.room}" data-sec="${room.section}">Book</button>`}</div>`;
    freeArea.appendChild(div);
  });
  renderBookings();
}

function renderBookings(){
  const bookings=getBookings();
  bookArea.innerHTML="";
  if(bookings.length===0){bookArea.innerHTML="<div class='small'>No bookings.</div>";return;}
  bookings.forEach(b=>{
    const div=document.createElement("div");
    div.className="room";
    div.innerHTML=`<div><strong>${b.room}</strong><br><small>${b.day} | ${SLOTS[b.slotIdx]}</small></div>
    <div><button class="btn-cancel" data-id="${b.id}">Cancel</button></div>`;
    bookArea.appendChild(div);
  });
}

// Event handlers
document.addEventListener("click",e=>{
  if(e.target.classList.contains("btn-book")){
    const id=e.target.dataset.id;
    const [day,slotIdx]=id.split("_");
    const bookings=getBookings();
    if(!bookings.find(b=>b.id===id)){
      bookings.push({id,day,slotIdx,room:e.target.dataset.room,section:e.target.dataset.sec});
      saveBookings(bookings); renderFree();
    }
  }
  if(e.target.classList.contains("btn-cancel")){
    const id=e.target.dataset.id;
    let bookings=getBookings().filter(b=>b.id!==id);
    saveBookings(bookings); renderFree();
  }
});

daySel.addEventListener("change",renderFree);
slotSel.addEventListener("change",renderFree);
document.getElementById("refreshBtn").addEventListener("click",renderFree);

renderFree();
