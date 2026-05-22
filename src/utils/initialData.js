export const initializeAppData = () => {
  const existingUsers = JSON.parse(localStorage.getItem('users') || '[]');

  const adminUsers = [
    {
      id: 1,
      name: 'Главный Администратор',
      email: 'admin@cinema.ru',
      password: 'admin123',
      isAdmin: true
    },
    {
      id: 2,
      name: 'Менеджер Кинотеатра',
      email: 'manager@cinema.ru',
      password: 'manager123',
      isAdmin: true
    }
  ];

  let usersUpdated = false;
  adminUsers.forEach(admin => {
    if (!existingUsers.find(user => user.email === admin.email)) {
      existingUsers.push(admin);
      usersUpdated = true;
    }
  });

  if (usersUpdated) {
    localStorage.setItem('users', JSON.stringify(existingUsers));
  }

  if (!localStorage.getItem('movies')) {
    localStorage.setItem('movies', JSON.stringify([]));
  }

  if (!localStorage.getItem('sessions')) {
    localStorage.setItem('sessions', JSON.stringify([]));
  }

  if (!localStorage.getItem('reviews')) {
    localStorage.setItem('reviews', JSON.stringify([]));
  }
};
