import React, { useEffect } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet-routing-machine/dist/leaflet-routing-machine.css";
import "leaflet-routing-machine";

const RouteMap = () => {
  useEffect(() => {
    // Initialize map
    const map = L.map("map", {
      center: [19.076, 72.8777], // Mumbai default
      zoom: 12,
    });

    // Add OpenStreetMap tiles
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OpenStreetMap contributors",
    }).addTo(map);

    // Routing control (hardcoded source → destination for now)
    const routingControl = L.Routing.control({
      waypoints: [
        L.latLng(19.076, 72.8777), // Mumbai
        L.latLng(19.2183, 72.9781), // Thane
      ],
      routeWhileDragging: true,
      createMarker: function (i, wp, nWps) {
        return L.marker(wp.latLng, {
          draggable: true,
        });
      },
    }).addTo(map);

    return () => {
      map.remove();
    };
  }, []);

  return (
    <div
      id="map"
      style={{ height: "80vh", width: "100%", borderRadius: "10px", margin: "20px auto" }}
    />
  );
};

export default RouteMap;
