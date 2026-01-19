import { useState } from 'react'
import './App.css'

// Generate all room numbers for the hotel
// Floors 1-9: 10 rooms each (101-110, 201-210, ..., 901-910)
// Floor 10: 7 rooms (1001-1007)
const generateAllRooms = () => {
  const rooms = []
  for (let floor = 1; floor <= 9; floor++) {
    for (let room = 1; room <= 10; room++) {
      rooms.push(floor * 100 + room)
    }
  }
  for (let room = 1; room <= 7; room++) {
    rooms.push(1000 + room)
  }
  return rooms
}

const ALL_ROOMS = generateAllRooms()

// Booking algorithm based on the pseudocode
const bookRooms = (availableRooms, k) => {
  if (k > 5) {
    return { error: "Cannot book more than 5 rooms at a time" }
  }
  if (k <= 0) {
    return { error: "Please enter a valid number of rooms" }
  }
  if (availableRooms.length < k) {
    return { error: "Not enough available rooms" }
  }

  // STEP 1: Group rooms by floor
  const floorRooms = new Map()
  
  for (const room of availableRooms) {
    const floor = Math.floor(room / 100)
    const index = room % 100
    if (!floorRooms.has(floor)) {
      floorRooms.set(floor, [])
    }
    floorRooms.get(floor).push({ index, room })
  }

  // STEP 2: Same-floor booking (highest priority)
  let bestRooms = []
  let minTime = Infinity

  for (const [floor, roomsOnFloor] of floorRooms) {
    const indexes = roomsOnFloor.sort((a, b) => a.index - b.index)
    
    if (indexes.length < k) {
      continue
    }

    for (let i = 0; i <= indexes.length - k; i++) {
      const first = indexes[i]
      const last = indexes[i + k - 1]
      const time = last.index - first.index

      if (time < minTime) {
        minTime = time
        bestRooms = indexes.slice(i, i + k).map(r => r.room)
      }
    }
  }

  if (bestRooms.length > 0) {
    return { rooms: bestRooms, travelTime: minTime }
  }

  // STEP 3: Multi-floor booking
  const roomList = availableRooms.map(room => ({
    floor: Math.floor(room / 100),
    index: room % 100,
    room
  }))

  roomList.sort((a, b) => {
    if (a.floor !== b.floor) return a.floor - b.floor
    return a.index - b.index
  })

  let minTotalTime = Infinity
  bestRooms = []

  for (let i = 0; i <= roomList.length - k; i++) {
    const first = roomList[i]
    const last = roomList[i + k - 1]

    const verticalTime = Math.abs(first.floor - last.floor) * 2
    const horizontalTime = Math.abs(first.index - last.index)
    const totalTime = verticalTime + horizontalTime

    if (totalTime < minTotalTime) {
      minTotalTime = totalTime
      bestRooms = roomList.slice(i, i + k).map(r => r.room)
    }
  }

  return { rooms: bestRooms, travelTime: minTotalTime }
}

function App() {
  const [bookedRooms, setBookedRooms] = useState(new Set())
  const [selectedRooms, setSelectedRooms] = useState(new Set())
  const [numRooms, setNumRooms] = useState('')
  const [message, setMessage] = useState('')

  const getAvailableRooms = () => {
    return ALL_ROOMS.filter(room => !bookedRooms.has(room))
  }

  const handleBook = () => {
    const k = parseInt(numRooms)
    if (isNaN(k)) {
      setMessage('Please enter a valid number')
      return
    }

    const availableRooms = getAvailableRooms()
    const result = bookRooms(availableRooms, k)

    if (result.error) {
      setMessage(result.error)
      setSelectedRooms(new Set())
      return
    }

    const newBooked = new Set(bookedRooms)
    result.rooms.forEach(room => newBooked.add(room))
    setBookedRooms(newBooked)
    setSelectedRooms(new Set(result.rooms))
    setMessage(`Booked rooms: ${result.rooms.join(', ')} (Travel time: ${result.travelTime} min)`)
  }

  const handleReset = () => {
    setBookedRooms(new Set())
    setSelectedRooms(new Set())
    setNumRooms('')
    setMessage('')
  }

  const handleRandom = () => {
    const randomBooked = new Set()
    const occupancyRate = 0.3 + Math.random() * 0.4 // 30-70% occupancy
    
    ALL_ROOMS.forEach(room => {
      if (Math.random() < occupancyRate) {
        randomBooked.add(room)
      }
    })
    
    setBookedRooms(randomBooked)
    setSelectedRooms(new Set())
    setMessage(`Random occupancy generated: ${randomBooked.size} rooms booked`)
  }

  const getRoomStatus = (room) => {
    if (selectedRooms.has(room)) return 'selected'
    if (bookedRooms.has(room)) return 'booked'
    return 'available'
  }

  // Generate floors data for rendering
  const floors = []
  for (let floor = 1; floor <= 9; floor++) {
    const rooms = []
    for (let room = 1; room <= 10; room++) {
      rooms.push(floor * 100 + room)
    }
    floors.push({ floor, rooms })
  }
  // Floor 10
  const floor10Rooms = []
  for (let room = 1; room <= 7; room++) {
    floor10Rooms.push(1000 + room)
  }
  floors.push({ floor: 10, rooms: floor10Rooms })

  return (
    <div className="app">
      <h1>Hotel Room Reservation System</h1>
      
      <div className="controls">
        <input
          type="number"
          placeholder="No of Rooms"
          value={numRooms}
          onChange={(e) => setNumRooms(e.target.value)}
          min="1"
          max="5"
        />
        <button onClick={handleBook}>Book</button>
        <button onClick={handleReset}>Reset</button>
        <button onClick={handleRandom}>Random</button>
      </div>

      {message && <div className="message">{message}</div>}

      <div className="legend">
        <div className="legend-item">
          <div className="room-box available"></div>
          <span>Available</span>
        </div>
        <div className="legend-item">
          <div className="room-box booked"></div>
          <span>Booked</span>
        </div>
      </div>

      <div className="hotel-container">
        <div className="stairs-lift">
          <div className="stairs-label">STAIRS / LIFT</div>
        </div>
        
        <div className="floors-container">
          {floors.map(({ floor, rooms }) => (
            <div key={floor} className="floor-row">
              <div className="floor-label">F{floor}</div>
              <div className="rooms-row">
                {rooms.map(room => (
                  <div
                    key={room}
                    className={`room-box ${getRoomStatus(room)}`}
                    title={`Room ${room}`}
                  >
                    {room % 100 || 7}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="stats">
        <p>
          <strong>{ALL_ROOMS.length}</strong>
          <span>Total Rooms</span>
        </p>
        <p>
          <strong>{ALL_ROOMS.length - bookedRooms.size}</strong>
          <span>Available</span>
        </p>
        <p>
          <strong>{bookedRooms.size}</strong>
          <span>Booked</span>
        </p>
      </div>
    </div>
  )
}

export default App
