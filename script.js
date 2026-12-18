let contacts = JSON.parse(localStorage.getItem('contacts')) || [];
let editId = null;
let photo = '';
const $ = (id) => document.getElementById(id);
const modal = $('contactModal');
function save() {
  localStorage.setItem('contacts', JSON.stringify(contacts));
  render();
}
function fillAvatar(el, c) {
  if (c.photo) {
    el.style.backgroundImage = `url("${c.photo}")`;
  } else {
    el.textContent = c.name.slice(0, 2).toUpperCase();
  }
}
function setToggle(btn, active, activeClass, onIcon, offIcon) {
  btn.classList.toggle(activeClass, active);
  btn.firstElementChild.className = 'bi ' + (active ? onIcon : offIcon);
}
function createCard(c) {
  const card = $('cardTemplate').content.cloneNode(true);
  fillAvatar(card.querySelector('.avatar'), c);
  card.querySelector('.card-name').textContent = c.name;
  card.querySelector('.phone').textContent = c.phone;
  card.querySelector('.act-call').href = 'tel:' + c.phone;
  if (c.email) {
    card.querySelector('.email').textContent = c.email;
    card.querySelector('.act-mail').href = 'mailto:' + c.email;
  } else {
    card.querySelector('.email-row').remove();
    card.querySelector('.act-mail').remove();
  }
  if (c.address) {
    card.querySelector('.address').textContent = c.address;
  } else {
    card.querySelector('.address-row').remove();
  }
  const favBtn = card.querySelector('.btn-fav');
  const emgBtn = card.querySelector('.btn-emg');
  setToggle(favBtn, c.fav, 'act-star', 'bi-star-fill', 'bi-star');
  setToggle(emgBtn, c.emg, 'act-heart', 'bi-heart-fill', 'bi-heart');
  favBtn.addEventListener('click', () => toggle(c.id, 'fav'));
  emgBtn.addEventListener('click', () => toggle(c.id, 'emg'));
  card.querySelector('.btn-edit').addEventListener('click', () => edit(c.id));
  card.querySelector('.btn-delete').addEventListener('click', () => remove(c.id));
  return card;
}
function fillSide(box, arr, emptyText) {
  box.replaceChildren();
  if (!arr.length) {
    const p = document.createElement('p');
    p.className = 'side-empty';
    p.textContent = emptyText;
    box.appendChild(p);
    return;
  }
  arr.forEach(c => {
    const item = $('sideTemplate').content.cloneNode(true);
    fillAvatar(item.querySelector('.avatar'), c);
    item.querySelector('.side-name').textContent = c.name;
    item.querySelector('.side-phone').textContent = c.phone;
    box.appendChild(item);
  });
}
function render() {
  const q = $('searchInput').value.toLowerCase();
  const list = contacts.filter(c =>
    c.name.toLowerCase().includes(q) ||
    c.phone.includes(q) ||
    c.email.toLowerCase().includes(q)
  );
  const favs = contacts.filter(c => c.fav);
  const emgs = contacts.filter(c => c.emg);
  $('totalCount').textContent = contacts.length;
  $('subCount').textContent = contacts.length;
  $('favCount').textContent = favs.length;
  $('emgCount').textContent = emgs.length;
  $('emptyState').classList.toggle('hidden', list.length > 0);
  $('contactsList').replaceChildren(...list.map(createCard));
  fillSide($('favList'), favs, 'No favorites yet');
  fillSide($('emgList'), emgs, 'No emergency contacts');
}
function toggle(id, key) {
  const c = contacts.find(c => c.id === id);
  c[key] = !c[key];
  save();
}
function edit(id) {
  openModal(contacts.find(c => c.id === id));
}
function remove(id) {
  const c = contacts.find(c => c.id === id);
  Swal.fire({
    title: 'Delete Contact?',
    text: `Are you sure you want to delete ${c.name}? This action cannot be undone.`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#dc2626',
    cancelButtonColor: '#6b7280',
    confirmButtonText: 'Yes, delete it!',
  }).then((result) => {
    if (!result.isConfirmed) return;
    contacts = contacts.filter(c => c.id !== id);
    save();
    Swal.fire({
      icon: 'success',
      title: 'Deleted!',
      text: 'Contact has been deleted.',
      timer: 1500,
      showConfirmButton: false,
    });
  });
}
function openModal(c = null) {
  $('contactForm').reset();
  document.querySelectorAll('.invalid').forEach(el => el.classList.remove('invalid'));
  editId = c ? c.id : null;
  photo = c ? c.photo : '';
  $('modalTitle').textContent = c ? 'Edit Contact' : 'Add New Contact';
  if (c) {
    $('name').value = c.name;
    $('phone').value = c.phone;
    $('email').value = c.email;
    $('address').value = c.address;
    $('group').value = c.group;
    $('notes').value = c.notes;
    $('isFav').checked = c.fav;
    $('isEmg').checked = c.emg;
  }
  showPhoto();
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeModal() {
  modal.classList.remove('open');
  document.body.style.overflow = '';
}
document.querySelectorAll('[data-close]').forEach(btn => btn.addEventListener('click', closeModal));
modal.addEventListener('click', (e) => {
  if (e.target === modal) closeModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
});
function showPhoto() {
  const preview = $('avatarPreview');
  preview.style.backgroundImage = photo ? `url("${photo}")` : '';
  preview.firstElementChild.style.display = photo ? 'none' : '';
}
$('photoInput').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    photo = reader.result;
    showPhoto();
  };
  reader.readAsDataURL(file);
});
function validate() {
  const nameOk = /^[\p{L}\s]{3,}$/u.test($('name').value.trim());
  const phoneOk = /^01[0125][0-9]{8}$/.test($('phone').value.trim());
  const emailOk = !$('email').value || /^\S+@\S+\.\S{2,}$/.test($('email').value);
  const used = contacts.some(c => c.phone === $('phone').value.trim() && c.id !== editId);
  $('name').classList.toggle('invalid', !nameOk);
  $('phone').classList.toggle('invalid', !phoneOk || used);
  $('email').classList.toggle('invalid', !emailOk);
  $('phoneError').textContent = used
    ? 'This phone number already exists.'
    : 'Enter a valid Egyptian number (e.g., 01012345678).';
  return nameOk && phoneOk && emailOk && !used;
}
$('addBtn').addEventListener('click', () => openModal());
$('searchInput').addEventListener('input', render);
$('contactForm').addEventListener('submit', (e) => {
  e.preventDefault();
  if (!validate()) return;
  const data = {
    name: $('name').value.trim(),
    phone: $('phone').value.trim(),
    email: $('email').value.trim(),
    address: $('address').value.trim(),
    group: $('group').value,
    notes: $('notes').value.trim(),
    fav: $('isFav').checked,
    emg: $('isEmg').checked,
    photo: photo,
  };
  const isEdit = editId !== null;
  if (isEdit) {
    contacts = contacts.map(c => c.id === editId ? { ...c, ...data } : c);
  } else {
    contacts.push({ id: Date.now().toString(), ...data });
  }
  save();
  closeModal();
  Swal.fire({
    icon: 'success',
    title: isEdit ? 'Updated!' : 'Added!',
    text: isEdit ? 'Contact has been updated successfully.' : 'Contact has been added successfully.',
    timer: 1500,
    showConfirmButton: false,
  });
});
render();
