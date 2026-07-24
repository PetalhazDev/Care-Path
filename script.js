(function(){
  // ---------------- Data ----------------
  var SPECIALTIES = ["All","General","Pediatrics","Cardiology","Dermatology","Dentistry","Gynaecology"];
  var DOCTORS = [
    {id:"d1", name:"Dr. Adaeze Nwosu", spec:"General", years:9, avail:"now", color:"#4F7A6B", bio:"General consultations, routine checkups, and referrals."},
    {id:"d2", name:"Dr. Tunde Bankole", spec:"Cardiology", years:14, avail:"queue", color:"#E3A33E", bio:"Heart health, hypertension management, ECG review."},
    {id:"d3", name:"Dr. Folake Ajayi", spec:"Pediatrics", years:7, avail:"now", color:"#E2543B", bio:"Child wellness visits, vaccinations, growth monitoring."},
    {id:"d4", name:"Dr. Chinedu Okafor", spec:"Dermatology", years:6, avail:"full", color:"#10243E", bio:"Skin conditions, acne treatment, minor procedures."},
    {id:"d5", name:"Dr. Bisi Adeyemi", spec:"Gynaecology", years:11, avail:"now", color:"#4F7A6B", bio:"Women's health, prenatal care, routine screening."},
    {id:"d6", name:"Dr. Emeka Eze", spec:"Dentistry", years:5, avail:"queue", color:"#E3A33E", bio:"Cleanings, fillings, and general dental care."},
    {id:"d7", name:"Dr. Ngozi Umeh", spec:"General", years:12, avail:"now", color:"#4F7A6B", bio:"Family medicine and chronic condition management."},
    {id:"d8", name:"Dr. Yusuf Garba", spec:"Cardiology", years:16, avail:"full", color:"#10243E", bio:"Cardiac diagnostics and long-term care planning."},
    {id:"d9", name:"Dr. Amaka Obi", spec:"Pediatrics", years:8, avail:"now", color:"#E2543B", bio:"Newborn care through adolescent medicine."}
  ];
  var AVAIL_LABEL = { now:{t:"Available now", cls:"avail-now"}, queue:{t:"Short wait", cls:"avail-queue"}, full:{t:"Fully booked today", cls:"avail-full"} };
  var TIMES = ["9:00 AM","9:30 AM","10:00 AM","10:30 AM","11:00 AM","11:30 AM","2:00 PM","2:30 PM","3:00 PM","3:30 PM","4:00 PM","4:30 PM"];

  var TIPS = [
    {icon:"💧", title:"Stay hydrated in the heat", body:"Lagos heat increases fluid loss fast. Aim for at least 2 litres of water a day, more if you're outdoors."},
    {icon:"🩺", title:"Don't skip your BP check", body:"Hypertension often has no symptoms. A free check at any clinic takes under five minutes."},
    {icon:"🦟", title:"Reduce malaria risk", body:"Sleep under a treated net and clear standing water around your home — mosquitoes breed fast in rainy season."},
    {icon:"🍲", title:"Watch your salt intake", body:"Many local dishes are salt-heavy. Try reducing seasoning cubes and added salt gradually, not all at once."},
    {icon:"🚶", title:"Move for 20 minutes daily", body:"A brisk walk counts. Consistency matters more than intensity for long-term heart health."},
    {icon:"😴", title:"Protect your sleep", body:"Adults need 7–9 hours. Poor sleep raises risk for several chronic conditions over time."}
  ];

  var CLINICS = [
    {name:"Ikeja General Hospital", area:"Ikeja", dist:"1.2 km", open:true, hours:"24 hours"},
    {name:"Surulere Primary Health Centre", area:"Surulere", dist:"2.0 km", open:true, hours:"8am – 8pm"},
    {name:"Lagos Island Maternity Hospital", area:"Lagos Island", dist:"3.4 km", open:false, hours:"8am – 6pm"},
    {name:"Gbagada General Hospital", area:"Gbagada", dist:"4.1 km", open:true, hours:"24 hours"},
    {name:"Mainland Specialist Hospital", area:"Yaba", dist:"5.0 km", open:true, hours:"24 hours"},
    {name:"Alimosho General Hospital", area:"Alimosho", dist:"6.7 km", open:false, hours:"7am – 9pm"}
  ];

  var EMERGENCY_CONTACTS = [
    {name:"Lagos State Ambulance Service (LASEMS)", num:"767 / 112"},
    {name:"National Emergency Number", num:"112"},
    {name:"Lagos State Emergency Management Agency", num:"08137319243"},
    {name:"Poison Control / Toxicology", num:"08023169485"}
  ];

  var state = { selectedSpec:"All", selectedDoctor:null, selectedSlot:null, appointments:[], nextTicket:1042 };

  function pad(n){ return n<10 ? "0"+n : ""+n; }
  function fmtNow(){ var d=new Date(); return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate()); }

  // ---------------- Nav ----------------
  var navs = { book:document.getElementById('nav-book'), appts:document.getElementById('nav-appts'), tips:document.getElementById('nav-tips'), clinics:document.getElementById('nav-clinics') };
  var views = { book:document.getElementById('view-book'), appts:document.getElementById('view-appts'), tips:document.getElementById('view-tips'), clinics:document.getElementById('view-clinics') };
  function switchView(key){
    Object.keys(navs).forEach(function(k){
      navs[k].classList.toggle('active', k===key);
      views[k].classList.toggle('active', k===key);
    });
  }
  navs.book.addEventListener('click', function(){ switchView('book'); });
  navs.appts.addEventListener('click', function(){ switchView('appts'); renderAppointments(); });
  navs.tips.addEventListener('click', function(){ switchView('tips'); });
  navs.clinics.addEventListener('click', function(){ switchView('clinics'); });

  // ---------------- Emergency modal ----------------
  var modal = document.getElementById('emergency-modal');
  document.getElementById('emergency-list').innerHTML = EMERGENCY_CONTACTS.map(function(c){
    return '<div class="emergency-row"><span class="name">'+c.name+'</span><span class="num">'+c.num+'</span></div>';
  }).join('');
  document.getElementById('open-emergency').addEventListener('click', function(){ modal.classList.add('open'); });
  document.getElementById('close-emergency').addEventListener('click', function(){ modal.classList.remove('open'); });
  modal.addEventListener('click', function(e){ if(e.target === modal) modal.classList.remove('open'); });

  // ---------------- Doctor filter + grid ----------------
  var filterRow = document.getElementById('filter-row');
  filterRow.innerHTML = SPECIALTIES.map(function(s){
    return '<button class="filter-chip '+(s==='All'?'active':'')+'" data-spec="'+s+'">'+s+'</button>';
  }).join('');
  filterRow.addEventListener('click', function(e){
    var btn = e.target.closest('.filter-chip');
    if(!btn) return;
    state.selectedSpec = btn.getAttribute('data-spec');
    filterRow.querySelectorAll('.filter-chip').forEach(function(b){ b.classList.toggle('active', b===btn); });
    renderDoctors();
  });

  function initials(name){
    var parts = name.replace('Dr. ','').split(' ');
    return (parts[0][0]+ (parts[1]?parts[1][0]:'')).toUpperCase();
  }

  function renderDoctors(){
    var list = state.selectedSpec === "All" ? DOCTORS : DOCTORS.filter(function(d){ return d.spec === state.selectedSpec; });
    document.getElementById('doctor-count').textContent = list.length + ' doctors';
    document.getElementById('doctor-grid').innerHTML = list.map(function(d){
      var av = AVAIL_LABEL[d.avail];
      var sel = state.selectedDoctor === d.id ? 'selected' : '';
      return '<div class="doctor-card '+sel+'" data-id="'+d.id+'">'+
        '<div class="doctor-top">'+
          '<div class="avatar" style="background:'+d.color+';">'+initials(d.name)+'</div>'+
          '<div><div class="doctor-name">'+d.name+'</div><div class="doctor-spec">'+d.spec+'</div></div>'+
        '</div>'+
        '<div class="doctor-meta"><span>'+d.years+' yrs experience</span><span class="availability '+av.cls+'">'+av.t+'</span></div>'+
        '<p class="doctor-bio">'+d.bio+'</p>'+
      '</div>';
    }).join('');

    document.querySelectorAll('.doctor-card').forEach(function(card){
      card.addEventListener('click', function(){
        var d = DOCTORS.find(function(x){ return x.id === card.getAttribute('data-id'); });
        if(d.avail === 'full') return;
        state.selectedDoctor = d.id;
        state.selectedSlot = null;
        renderDoctors();
        openBooking(d);
      });
    });
  }

  // ---------------- Booking flow ----------------
  var bookingSection = document.getElementById('booking-section');
  var slotGrid = document.getElementById('slot-grid');
  var confirmBtn = document.getElementById('confirm-booking');

  function openBooking(d){
    bookingSection.style.display = 'block';
    document.getElementById('selected-doctor-label').textContent = d.name + ' · ' + d.spec;
    var bookedSlots = {};
    state.appointments.forEach(function(a){ if(a.doctorId===d.id) bookedSlots[a.time]=true; });
    slotGrid.innerHTML = TIMES.map(function(t, i){
      var taken = bookedSlots[t] || (d.avail==='queue' && i % 3 === 0);
      return '<button type="button" class="slot" data-time="'+t+'" '+(taken?'disabled':'')+'>'+t+'</button>';
    }).join('');
    document.getElementById('ticket-preview').innerHTML = '';
    confirmBtn.disabled = true;
    bookingSection.scrollIntoView({behavior:'smooth', block:'start'});
  }

  slotGrid.addEventListener('click', function(e){
    var btn = e.target.closest('.slot');
    if(!btn || btn.disabled) return;
    slotGrid.querySelectorAll('.slot').forEach(function(s){ s.classList.remove('selected'); });
    btn.classList.add('selected');
    state.selectedSlot = btn.getAttribute('data-time');
    confirmBtn.disabled = false;
  });

  confirmBtn.addEventListener('click', function(){
    var d = DOCTORS.find(function(x){ return x.id === state.selectedDoctor; });
    var name = document.getElementById('patient-name').value.trim() || 'Patient';
    var phone = document.getElementById('patient-phone').value.trim() || 'Not provided';
    var reason = document.getElementById('patient-reason').value.trim() || 'General consultation';
    var code = 'CP-'+(state.nextTicket++);
    var appt = { code:code, doctorId:d.id, doctorName:d.name, spec:d.spec, time:state.selectedSlot, date:fmtNow(), patient:name, phone:phone, reason:reason };
    state.appointments.push(appt);

    document.getElementById('ticket-preview').innerHTML =
      '<div class="ticket">'+
        '<div class="ticket-main">'+
          '<span class="label">Appointment confirmed</span>'+
          '<h3>'+d.name+'</h3>'+
          '<div class="ticket-row"><span>Date</span><strong>'+appt.date+'</strong></div>'+
          '<div class="ticket-row"><span>Time</span><strong>'+appt.time+'</strong></div>'+
          '<div class="ticket-row"><span>Patient</span><strong>'+name+'</strong></div>'+
          '<div class="ticket-row"><span>SMS reminder</span><strong>Sent to '+phone+'</strong></div>'+
        '</div>'+
        '<div class="ticket-stub"><span class="code">'+code+'</span></div>'+
      '</div>';

    confirmBtn.disabled = true;
    slotGrid.querySelectorAll('.slot').forEach(function(s){ s.classList.remove('selected'); s.disabled = s.disabled || s.getAttribute('data-time')===appt.time; });
    document.getElementById('patient-name').value = '';
    document.getElementById('patient-phone').value = '';
    document.getElementById('patient-reason').value = '';
  });

  // ---------------- Appointments view ----------------
  function renderAppointments(){
    var list = state.appointments;
    document.getElementById('appt-count').textContent = list.length + ' upcoming';
    if(list.length === 0){
      document.getElementById('appt-list').innerHTML = '<p style="font-size:13px; color:rgba(250,246,239,0.5);">No appointments booked yet. Head to the Book tab to schedule one.</p>';
      return;
    }
    document.getElementById('appt-list').innerHTML = list.map(function(a, i){
      var timeParts = a.time.split(' ');
      return '<div class="appt-item">'+
        '<div class="appt-time">'+timeParts[0]+'<span class="d">'+timeParts[1]+'</span></div>'+
        '<div class="appt-body">'+
          '<div class="appt-title">'+a.doctorName+' · '+a.spec+'</div>'+
          '<div class="appt-meta">'+a.code+' · '+a.date+' · '+a.reason+'</div>'+
        '</div>'+
        '<span class="sms-pill">📩 SMS sent</span>'+
        '<button class="appt-cancel" data-i="'+i+'">Cancel</button>'+
      '</div>';
    }).join('');
    document.querySelectorAll('.appt-cancel').forEach(function(btn){
      btn.addEventListener('click', function(){
        state.appointments.splice(parseInt(btn.getAttribute('data-i'),10), 1);
        renderAppointments();
      });
    });
  }

  // ---------------- Health tips ----------------
  document.getElementById('tips-grid').innerHTML = TIPS.map(function(t){
    return '<div class="tip-card"><div class="icon">'+t.icon+'</div><h4>'+t.title+'</h4><p>'+t.body+'</p></div>';
  }).join('');

  // ---------------- Clinics ----------------
  document.getElementById('clinic-list').innerHTML = CLINICS.map(function(c){
    return '<div class="clinic-item">'+
      '<div class="clinic-dist">'+c.dist+'</div>'+
      '<div class="clinic-body"><div class="clinic-name">'+c.name+'</div><div class="clinic-meta">'+c.area+' · '+c.hours+'</div></div>'+
      '<span class="open-pill '+(c.open?'open-yes':'open-no')+'">'+(c.open?'Open now':'Closed')+'</span>'+
    '</div>';
  }).join('');

  renderDoctors();
  renderAppointments();
})();