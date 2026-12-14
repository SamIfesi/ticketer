import api from './api';

// Downloads one ticket (pdf | png) for a guest, authorised by the guest token.
export async function downloadGuestTicket(token, ticketId, format = 'pdf') {
  const isPng = format === 'png';
  const response = await api.get(
    `/guest/tickets/${token}/${ticketId}/download${isPng ? '/png' : ''}`,
    { responseType: 'blob', skipLoader: true, timeout: 130000 }
  );

  const blob = new Blob([response.data], {
    type: isPng ? 'image/png' : 'application/pdf',
  });
  const url = window.URL.createObjectURL(blob);

  let filename = isPng ? 'ticket.png' : 'ticket.pdf';
  const disposition = response.headers['content-disposition'];
  const match = disposition && disposition.match(/filename="?([^"]+)"?/);
  if (match) filename = match[1];

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
  return true;
}