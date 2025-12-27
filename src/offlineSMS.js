import React, { useState } from 'react';

// This is the component that handles the offline SMS functionality.
function OfflineSMS({ guardians, currentLocation, user }) {
    const [messageStatus, setMessageStatus] = useState(null);

    const getFormattedLocationURL = (latitude, longitude) => {
        return `https://www.google.com/maps?q=${latitude},${longitude}`;
    };

    const handleSendSMS = () => {
        if (!navigator.onLine) {
            setMessageStatus("Finding location to send offline SMS...");
            
            // This promise-based approach correctly waits for the location.
            new Promise((resolve, reject) => {
                if (navigator.geolocation) {
                    navigator.geolocation.getCurrentPosition(
                        (pos) => resolve(pos.coords),
                        (err) => reject(err),
                        { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
                    );
                } else {
                    reject(new Error("Geolocation not supported."));
                }
            })
            .then(coords => {
                const locationURL = getFormattedLocationURL(coords.latitude, coords.longitude);
                const message = `Emergency! My location is: ${locationURL}`;

                if (window.sms) {
                    guardians.forEach(guardian => {
                        const number = guardian.number;
                        window.sms.send(number, message, {}, 
                            () => {
                                setMessageStatus(`Offline SMS sent to ${guardian.name}.`);
                            }, 
                            (err) => {
                                setMessageStatus(`Failed to send SMS to ${guardian.name}: ${err}`);
                            }
                        );
                    });
                } else {
                    setMessageStatus("SMS plugin not available.");
                }
            })
            .catch(err => {
                setMessageStatus(`Failed to get location: ${err.message}.`);
                console.error("Location error:", err);
            });

        } else {
            setMessageStatus("Online. Using regular alerts.");
        }
    };

    return (
        <div style={{ padding: '1rem', textAlign: 'center' }}>
            <button
                onClick={handleSendSMS}
                style={{
                    padding: '0.8rem 1.5rem',
                    backgroundColor: '#FF3333',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '1rem',
                    fontWeight: '600',
                    cursor: 'pointer'
                }}
            >
                Send Offline SOS
            </button>
            {messageStatus && <p style={{ marginTop: '1rem', color: '#fff' }}>{messageStatus}</p>}
        </div>
    );
}

export default OfflineSMS;