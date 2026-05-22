export const generateHallLayout = (hallType) => {
  const layouts = {
    small: {
      name: 'Малый зал',
      rows: 5,
      seatsPerRow: 10,
      layout: [
        { row: 1, type: 'premium', seats: 10 },
        { row: 2, type: 'premium', seats: 10 },
        { row: 3, type: 'standard', seats: 10 },
        { row: 4, type: 'standard', seats: 10 },
        { row: 5, type: 'standard', seats: 10 }
      ]
    },
    large: {
      name: 'Большой зал',
      rows: 8,
      seatsPerRow: 12,
      layout: [
        { row: 1, type: 'luxury', seats: 8 },
        { row: 2, type: 'premium', seats: 10 },
        { row: 3, type: 'premium', seats: 10 },
        { row: 4, type: 'standard', seats: 12 },
        { row: 5, type: 'standard', seats: 12 },
        { row: 6, type: 'standard', seats: 12 },
        { row: 7, type: 'standard', seats: 12 },
        { row: 8, type: 'standard', seats: 12 }
      ]
    },
    vip: {
      name: 'VIP зал',
      rows: 3,
      seatsPerRow: 8,
      layout: [
        { row: 1, type: 'vip', seats: 6 },
        { row: 2, type: 'vip', seats: 7 },
        { row: 3, type: 'vip', seats: 7 }
      ]
    }
  };

  return layouts[hallType] || layouts.small;
};

export const generateSeats = (hallLayout, ticketPrices, bookedSeats = []) => {
  const seats = [];
  
  hallLayout.layout.forEach(rowConfig => {
    for (let seatNumber = 1; seatNumber <= rowConfig.seats; seatNumber++) {
      const seatId = `${rowConfig.row}-${seatNumber}`;
      const isBooked = bookedSeats.some(booked => 
        booked.row === rowConfig.row && booked.seat === seatNumber
      );
      
      seats.push({
        id: seatId,
        row: rowConfig.row,
        number: seatNumber,
        type: rowConfig.type,
        price: ticketPrices[rowConfig.type] || 0,
        available: !isBooked
      });
    }
  });
  
  return seats;
};

export const getSeatTypeName = (type) => {
  const typeNames = {
    standard: 'Стандартный',
    premium: 'Премиум',
    luxury: 'Люкс',
    vip: 'VIP'
  };
  
  return typeNames[type] || type;
};