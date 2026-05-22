import React from 'react';
import './About.css';

const About = () => {
  const cinemaInfo = {
    workingHours: [
      { day: 'Понедельник - Пятница', hours: '08:00 - 23:00' },
      { day: 'Суббота', hours: '9:00 - 00:00' },
      { day: 'Воскресенье', hours: '10:00 - 00:00' }
    ],
    halls: [
      { name: 'Малый зал', capacity: 50},
      { name: 'Большой зал', capacity: 88},
      { name: 'VIP зал', capacity: 20}
    ]
  };

  return (
    <div className="about-page">
      <div className="about-hero">
        <h1>О кинотеатре CineMagic</h1>
        <p>Мы - современный кинотеатр с новейшими технологиями и комфортными условиями для просмотра фильмов</p>
      </div>

      <div className="about-content">
        <div className="info-section">
          <h2>Наши услуги</h2>
          <div className="services-list">
            <div className="service-item">
              <div className="service-info">
                <h3>Онлайн-бронирование</h3>
                <p>Бронируйте билеты заранее через наш сайт</p>
              </div>
            </div>
            
            <div className="service-item">
              <div className="service-info">
                <h3>Кинобар</h3>
                <p>Попкорн, напитки и сладости по доступным ценам</p>
              </div>
            </div>
            
            <div className="service-item">
              <div className="service-info">
                <h3>Парковка</h3>
                <p>Бесплатная парковка на 25 автомобилей</p>
              </div>
            </div>
            
            <div className="service-item">
              <div className="service-info">
                <h3>Организация мероприятий</h3>
                <p>Проведение пресс-конференций, корпоративов, дней рождений и праздников</p>
              </div>
            </div>
          </div>
        </div>

        <div className="info-section">
          <h2>Наши залы</h2>
          <div className="halls-grid">
            {cinemaInfo.halls.map((hall, index) => (
              <div key={index} className="hall-card">
                <h3>{hall.name}</h3>
                <p className="hall-capacity">Вместимость: {hall.capacity} мест</p>
                <p className="hall-description">{hall.description}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="info-section">
          <h2>Контактная информация</h2>
          <div className="info-grid">
            <div className="info-card">
              <h3>Адрес</h3>
              <p>г. Витебск, ул. Ленина, д. 40</p>
            </div>
            
            <div className="info-card">
              <h3>Телефон</h3>
              <p>+375-212-60-36-38</p>
            </div>
            
            <div className="info-card">
              <h3>Email</h3>
              <p>cinemagic-tickets@gmail.com</p>
            </div>
          </div>
        </div>

        <div className="info-section">
          <h2>Режим работы</h2>
          <div className="working-hours">
            {cinemaInfo.workingHours.map((item, index) => (
              <div key={index} className="hours-item">
                <span className="hours-day">{item.day}</span>
                <span className="hours-time">{item.hours}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
