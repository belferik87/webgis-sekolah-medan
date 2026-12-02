// 1. Peta dasar, dipusatkan di Kota Medan
const map = L.map('map').setView([3.58, 98.67], 13);

L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '&copy; OpenStreetMap'
}).addTo(map);

// 2. Warna per jenjang
const warna = { SD: '#e74c3c', SMP: '#2980b9', SMA: '#27ae60' };

// 3. Layer buffer 1 km (hasil Langkah A)
const lapisanBuffer = L.layerGroup().addTo(map);
fetch('data/buffer_sekolah_1km.geojson')
  .then(r => r.json())
  .then(d => L.geoJSON(d, {
    style: { color: '#e6a100', weight: 1, fillOpacity: 0.25 }
  }).addTo(lapisanBuffer));

// 4. Layer titik sekolah dengan popup
const lapisanSekolah = L.layerGroup().addTo(map);
fetch('data/sekolah.geojson')
  .then(r => r.json())
  .then(d => L.geoJSON(d, {
    pointToLayer: (f, latlng) => L.circleMarker(latlng, {
      radius: 7, color: '#fff', weight: 1.5,
      fillColor: warna[f.properties.jenjang], fillOpacity: 0.9
    }),
    onEachFeature: (f, l) =>
      l.bindPopup('<b>' + f.properties.nama + '</b><br>Jenjang: ' + f.properties.jenjang)
  }).addTo(lapisanSekolah));

// 5. Kontrol layer
L.control.layers(null, {
  'Sekolah': lapisanSekolah,
  'Jangkauan 1 km': lapisanBuffer
}).addTo(map);

// 6. Legenda
const legenda = L.control({ position: 'bottomright' });
legenda.onAdd = function () {
  const div = L.DomUtil.create('div', 'legenda');
  div.innerHTML = '<b>Jenjang</b><br>' +
    Object.keys(warna).map(k => '<span style="background:' + warna[k] + '"></span>' + k).join('<br>');
  return div;
};
legenda.addTo(map);
