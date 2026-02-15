import { useMemo, useState } from 'react';
import { Compass, LocateFixed, MapPinned, Moon, Navigation, Search, Sun } from 'lucide-react';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const appleLikePlaces = [
  { id: 1, name: 'Golden Gate Bridge', lat: 37.8199, lng: -122.4783, tag: 'Landmark' },
  { id: 2, name: 'Ferry Building', lat: 37.7955, lng: -122.3937, tag: 'Food' },
  { id: 3, name: 'Dolores Park', lat: 37.7596, lng: -122.4269, tag: 'Park' },
  { id: 4, name: 'Apple Park Visitor Center', lat: 37.3349, lng: -122.0089, tag: 'Tech' }
];

const markerIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

const RecenterMap = ({ center }) => {
  const map = useMap();
  map.setView(center, 13);
  return null;
};

const MapPage = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(appleLikePlaces[0]);
  const [center, setCenter] = useState([37.7749, -122.4194]);
  const [loading, setLoading] = useState(false);

  const filteredPlaces = useMemo(
    () =>
      appleLikePlaces.filter(
        (place) =>
          place.name.toLowerCase().includes(query.toLowerCase()) ||
          place.tag.toLowerCase().includes(query.toLowerCase())
      ),
    [query]
  );

  const findLocation = async () => {
    if (!query.trim()) return;
    setLoading(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`
      );
      const results = await response.json();
      if (results?.length) {
        const lat = Number(results[0].lat);
        const lng = Number(results[0].lon);
        setCenter([lat, lng]);
        setSelected({ id: 'search', name: results[0].display_name, lat, lng, tag: 'Search Result' });
      }
    } finally {
      setLoading(false);
    }
  };

  const goToMyLocation = () => {
    navigator.geolocation.getCurrentPosition((position) => {
      setCenter([position.coords.latitude, position.coords.longitude]);
    });
  };

  return (
    <div className={`${darkMode ? 'dark' : ''}`}>
      <div className="h-screen bg-zinc-100 dark:bg-black text-zinc-900 dark:text-zinc-100 flex flex-col">
        <header className="p-4 border-b border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/70 backdrop-blur-xl z-[1000]">
          <div className="max-w-7xl mx-auto flex items-center gap-2 md:gap-4">
            <div className="flex items-center gap-2 font-semibold text-lg min-w-fit">
              <MapPinned size={20} /> iMaps
            </div>
            <div className="flex-1 relative">
              <Search size={16} className="absolute left-3 top-3 text-zinc-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && findLocation()}
                placeholder="Search for places, cities, restaurants..."
                className="w-full rounded-2xl border border-zinc-300 dark:border-zinc-700 bg-white/90 dark:bg-zinc-800/90 px-10 py-2 outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
            <button onClick={findLocation} className="imap-btn bg-blue-500 text-white" disabled={loading}>
              {loading ? 'Finding...' : 'Go'}
            </button>
            <button onClick={goToMyLocation} className="imap-btn">
              <LocateFixed size={16} />
            </button>
            <button onClick={() => setDarkMode((v) => !v)} className="imap-btn">
              {darkMode ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </header>

        <div className="flex-1 relative">
          <MapContainer center={center} zoom={13} scrollWheelZoom className="h-full w-full z-0">
            <RecenterMap center={center} />
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url={darkMode
                ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
                : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'}
            />
            {appleLikePlaces.map((place) => (
              <Marker
                icon={markerIcon}
                key={place.id}
                position={[place.lat, place.lng]}
                eventHandlers={{ click: () => setSelected(place) }}
              >
                <Popup>
                  <p className="font-medium">{place.name}</p>
                  <p className="text-xs opacity-70">{place.tag}</p>
                </Popup>
              </Marker>
            ))}
            {selected?.id === 'search' && (
              <Marker icon={markerIcon} position={[selected.lat, selected.lng]}>
                <Popup>{selected.name}</Popup>
              </Marker>
            )}
          </MapContainer>

          <div className="absolute left-0 right-0 bottom-0 p-3 md:p-5 z-[500]">
            <div className="max-w-4xl mx-auto rounded-3xl bg-white/85 dark:bg-zinc-900/85 backdrop-blur-xl border border-zinc-200 dark:border-zinc-700 shadow-xl p-4">
              <div className="flex flex-wrap gap-2 mb-3 text-xs">
                {['Drive', 'Transit', 'Walk', 'Satellite'].map((chip) => (
                  <span key={chip} className="px-3 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800">{chip}</span>
                ))}
              </div>
              <div className="grid md:grid-cols-2 gap-3 max-h-48 overflow-y-auto">
                {filteredPlaces.map((place) => (
                  <button
                    key={place.id}
                    onClick={() => {
                      setSelected(place);
                      setCenter([place.lat, place.lng]);
                    }}
                    className={`text-left p-3 rounded-2xl border ${selected?.id === place.id ? 'border-blue-500 bg-blue-50 dark:bg-blue-500/20' : 'border-zinc-200 dark:border-zinc-700'}`}
                  >
                    <div className="flex items-center justify-between">
                      <p className="font-medium">{place.name}</p>
                      <Compass size={14} className="opacity-60" />
                    </div>
                    <p className="text-xs opacity-70">{place.tag}</p>
                    <p className="text-xs opacity-60 mt-1">{place.lat.toFixed(4)}, {place.lng.toFixed(4)}</p>
                  </button>
                ))}
              </div>
              {selected && (
                <div className="mt-3 p-3 rounded-2xl bg-zinc-100 dark:bg-zinc-800/80 flex items-center justify-between">
                  <div>
                    <p className="font-medium">{selected.name}</p>
                    <p className="text-xs opacity-70">{selected.tag}</p>
                  </div>
                  <button className="imap-btn bg-blue-500 text-white">
                    <Navigation size={14} /> Route
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MapPage;
