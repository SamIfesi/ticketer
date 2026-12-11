import api from './api';

const BookingsService = {
  async createGuestBooking({ ticketTypeId, quantity, attendees, buyerName, buyerEmail }) {
    const response = await api.post('/guest/bookings', {
      ticket_type_id: ticketTypeId,
      quantity,
      attendees,
      buyer_name: buyerName,
      buyer_email: buyerEmail,
    });
    return response.data.data; // {booking_id, reference, amount, access_code, guest_token} or {free, guest_token}
  },

  async verifyGuestPayment({ reference, guestToken }) {
    const response = await api.post('/guest/bookings/verify', {
      reference,
      guest_token: guestToken,
    });
    return response.data.data;
  },

  async getGuestTickets(token) {
    const response = await api.get(`/guest/tickets/${token}`);
    return response.data.data; // booking + tickets[] (with attendee_name, qr_code_url)
  },

  async createBooking({ ticketTypeId, quantity, attendees }) {
    const response = await api.post('/bookings', {
      ticket_type_id: ticketTypeId,
      quantity,
      attendees,
    });
    return response.data.data; // return {booking_id, reference, amount, authorization_url, access_code}
  },
  
  // resume booking for unfinished payment
  async resumeBooking({ticketTypeId, quantity}) {
    const response = await api.post('/bookings/resume', {
      ticket_type_id: ticketTypeId,
      quantity
    })
    return response.data.data;  // return {booking_id, reference, amount, authorization_url, access_code}
  },

  // called after the paystack popup closes successfully.
  // PHP verifes with Paystack, marks booking paid, issues tickets, and returns the tickets to the client.
  async verifyPayment({ reference }) {
    const response = await api.post('/bookings/verify', { reference });
    return response.data.data;
  },

  async getMyBookings() {
    const response = await api.get('/bookings/mine');
    return response.data.data; // return {bookings[]}
  },

  async getBooking(id) {
    const response = await api.get(`/bookings/${id}`);
    return response.data.data; // return {booking} - includes tickets[]
  },
};
export default BookingsService;
