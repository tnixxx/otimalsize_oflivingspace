// Константы нормативов
const NORMS = {
    studio_main_room: 14,
    main_room: 16,
    bedroom_1person: 8,
    bedroom_2person: 10,
    kitchen_norm: 8,
    kitchen_min: 5,
    bathroom_min: 3.3,
    hallway_min: 3
};

// Коэффициенты комфорта
const COMFORT_COEFF = {
    'min': { living: 1.0, auxiliary: 1.0, total: 1.0 },
    'comfort': { living: 1.2, auxiliary: 1.3, total: 1.15 },
    'spacious': { living: 1.4, auxiliary: 1.6, total: 1.3 }
};

// Климатические коэффициенты
const CLIMATE_COEFF = {
    'moderate': { 
        total: 1.0, 
        notes: ['Стандартные климатические условия'] 
    },
    'northern': { 
        total: 1.15, 
        notes: [
            'Увеличенная площадь для утепления стен',
            'Рекомендуется гардеробная для зимней одежды',
            'Предусмотреть тамбур для теплозащиты'
        ] 
    },
    'southern': { 
        total: 1.10, 
        notes: [
            'Возможность расширенной террасы/балкона',
            'Рекомендуется второй санузел',
            'Учесть систему кондиционирования'
        ] 
    }
};

// Элементы DOM
const peopleSlider = document.getElementById('people');
const peopleValue = document.getElementById('peopleValue');
const bedroomsSelect = document.getElementById('bedrooms');
const comfortRadios = document.querySelectorAll('input[name="comfort"]');
const hasStudyCheckbox = document.getElementById('hasStudy');
const climateSelect = document.getElementById('climate');
const hasBalconyCheckbox = document.getElementById('hasBalcony');
const hasParkingCheckbox = document.getElementById('hasParking');
const hasPetsCheckbox = document.getElementById('hasPets');
const hasGymCheckbox = document.getElementById('hasGym');
const calculateBtn = document.getElementById('calculateBtn');
const resultSection = document.getElementById('resultSection');

// Элементы результатов
const totalAreaEl = document.getElementById('totalArea');
const livingAreaEl = document.getElementById('livingArea');
const auxiliaryAreaEl = document.getElementById('auxiliaryArea');
const breakdownListEl = document.getElementById('breakdownList');

// Обновление значения слайдера
peopleSlider.addEventListener('input', function() {
    peopleValue.textContent = this.value;
});

// Функция получения выбранного уровня комфорта
function getComfortLevel() {
    for (const radio of comfortRadios) {
        if (radio.checked) return radio.value;
    }
    return 'min';
}

// Функция получения названия климатической зоны
function getClimateName(climateCode) {
    const names = {
        'moderate': 'Умеренная',
        'northern': 'Северная',
        'southern': 'Южная'
    };
    return names[climateCode] || climateCode;
}

// Основная функция расчёта
function calculateOptimalArea() {
    // Получаем значения из формы
    const people = parseInt(peopleSlider.value);
    const bedrooms = parseInt(bedroomsSelect.value);
    const comfortLevel = getComfortLevel();
    const hasStudy = hasStudyCheckbox.checked;
    const climate = climateSelect.value;
    const hasBalcony = hasBalconyCheckbox.checked;
    const hasParking = hasParkingCheckbox.checked;
    const hasPets = hasPetsCheckbox.checked;
    const hasGym = hasGymCheckbox.checked;
    
    const coeff = COMFORT_COEFF[comfortLevel];
    const climateCoeff = CLIMATE_COEFF[climate];
    
    // 1. Расчёт жилой площади
    let livingArea = 0;
    let bedroomDescription = [];
    
    if (bedrooms === 0) {
        // Студия
        livingArea = NORMS.studio_main_room * coeff.living;
        bedroomDescription.push(`Общая комната: ${Math.round(livingArea)} м²`);
    } else {
        // Гостиная
        let livingRoomArea = NORMS.main_room * coeff.living;
        livingArea += livingRoomArea;
        bedroomDescription.push(`Гостиная: ${Math.round(livingRoomArea)} м²`);
        
        // Спальни
        for (let i = 0; i < bedrooms; i++) {
            let bedroomArea = (i === 0 ? NORMS.bedroom_2person : NORMS.bedroom_1person) * coeff.living;
            livingArea += bedroomArea;
            bedroomDescription.push(`Спальня ${i+1}: ${Math.round(bedroomArea)} м²`);
        }
    }
    
    // 2. Расчёт базовой вспомогательной площади
    const kitchenArea = (bedrooms === 0 ? NORMS.kitchen_min : NORMS.kitchen_norm) * coeff.auxiliary;
    const bathroomArea = NORMS.bathroom_min * coeff.auxiliary;
    const hallwayArea = NORMS.hallway_min * coeff.auxiliary;
    const storageArea = (comfortLevel !== 'min' ? 2 : 0);
    
    let auxiliaryArea = kitchenArea + bathroomArea + hallwayArea + storageArea;
    
    // 3. Дополнительная комната (кабинет/гостевая)
    let studyArea = 0;
    if (hasStudy) {
        studyArea = 12 * coeff.living;
        auxiliaryArea += studyArea;
    }
    
    // 4. Дополнительные опции
    let additionalArea = 0;
    let additionalDescription = [];
    let recommendations = [...climateCoeff.notes];
    
    // Балкон/лоджия
    if (hasBalcony) {
        const balconyArea = 4 * coeff.auxiliary;
        additionalArea += balconyArea;
        additionalDescription.push(`Балкон/лоджия: ${Math.round(balconyArea)} м²`);
        recommendations.push('Учтена площадь балкона/лоджии');
    }
    
    // Домашние животные
    if (hasPets) {
        const petsArea = 3 * coeff.living;
        additionalArea += petsArea;
        additionalDescription.push(`Зона для животных: ${Math.round(petsArea)} м²`);
        recommendations.push('Учтена площадь для содержания домашних животных');
    }
    
    // Спорт-зона
    if (hasGym) {
        const gymArea = 8 * coeff.living;
        additionalArea += gymArea;
        additionalDescription.push(`Спорт-зона: ${Math.round(gymArea)} м²`);
        recommendations.push('Рекомендуется отдельная зона для тренировок');
    }
    
    // Парковка (только рекомендация)
    if (hasParking) {
        recommendations.push('Рекомендуется наличие парковочного места или гаража');
    }
    
    // Добавляем дополнительную площадь к вспомогательной
    auxiliaryArea += additionalArea;
    
    // 5. Проверка на санитарный минимум (6 м² жилой площади на человека)
    const minLivingByPeople = people * 6;
    if (livingArea < minLivingByPeople) {
        // Корректируем жилую площадь
        const correctionFactor = minLivingByPeople / livingArea;
        livingArea = minLivingByPeople;
        
        // Корректируем описание комнат
        for (let i = 0; i < bedroomDescription.length; i++) {
            const match = bedroomDescription[i].match(/(\d+)/);
            if (match) {
                const oldArea = parseInt(match[0]);
                const newArea = Math.round(oldArea * correctionFactor);
                bedroomDescription[i] = bedroomDescription[i].replace(/\d+/, newArea);
            }
        }
        
        recommendations.push('Площадь увеличена до санитарного минимума (6 м² на человека)');
    }
    
    // 6. Итоговая площадь с ВСЕМИ коэффициентами
    let totalArea = (livingArea + auxiliaryArea) * coeff.total * climateCoeff.total;
    
    // Округление
    totalArea = Math.round(totalArea);
    livingArea = Math.round(livingArea);
    auxiliaryArea = Math.round(auxiliaryArea);
    
    // Возвращаем результат
    return {
        total: totalArea,
        living: livingArea,
        auxiliary: auxiliaryArea,
        breakdown: {
            bedrooms: bedroomDescription,
            kitchen: Math.round(kitchenArea),
            bathroom: Math.round(bathroomArea),
            hallway: Math.round(hallwayArea),
            storage: storageArea,
            study: hasStudy ? Math.round(studyArea) : 0,
            additional: additionalDescription
        },
        type: getApartmentType(bedrooms, totalArea, comfortLevel, hasStudy),
        recommendations: recommendations,
        climate: climate,
        hasParking: hasParking,
        comfortLevel: comfortLevel
    };
}

// Определение типа квартиры
function getApartmentType(bedrooms, totalArea, comfortLevel, hasStudy) {
    let type = "";
    
    if (bedrooms === 0) {
        type = "Студия";
    } else if (bedrooms === 1) {
        type = "1-комнатная квартира";
    } else if (bedrooms === 2) {
        type = "2-комнатная квартира";
    } else {
        type = `${bedrooms}-комнатная квартира`;
    }
    
    // Добавляем информацию о классе
    if (comfortLevel === 'comfort') type += " комфорт-класса";
    if (comfortLevel === 'spacious') type += " просторной планировки";
    
    // Добавляем информацию о дополнительной комнате
    if (hasStudy) type += " с дополнительным кабинетом";
    
    // Определяем размерную категорию
    if (totalArea < 50) type += " (компактная)";
    else if (totalArea < 80) type += " (средних размеров)";
    else if (totalArea < 120) type += " (просторная)";
    else type += " (апартаменты)";
    
    return type;
}

// Отображение результатов
function displayResults(result) {
    // Основные цифры
    totalAreaEl.textContent = `${result.total} м²`;
    livingAreaEl.textContent = `${result.living} м²`;
    auxiliaryAreaEl.textContent = `${result.auxiliary} м²`;
    
    // Детализация
    breakdownListEl.innerHTML = '';
    
    // Тип квартиры
    const typeItem = document.createElement('li');
    typeItem.innerHTML = `<strong>Тип квартиры:</strong> <span>${result.type}</span>`;
    breakdownListEl.appendChild(typeItem);
    
    // Разделитель
    const separator = document.createElement('li');
    separator.innerHTML = `<hr style="border: none; border-top: 1px dashed #ddd; margin: 10px 0;">`;
    breakdownListEl.appendChild(separator);
    
    // Основные комнаты
    const mainRoomsHeader = document.createElement('li');
    mainRoomsHeader.innerHTML = `<strong style="color: #2c3e50;">Основные помещения:</strong>`;
    breakdownListEl.appendChild(mainRoomsHeader);
    
    result.breakdown.bedrooms.forEach(room => {
        const li = document.createElement('li');
        li.innerHTML = `<strong>${room.split(':')[0]}:</strong> <span>${room.split(':')[1]}</span>`;
        breakdownListEl.appendChild(li);
    });
    
    // Вспомогательные помещения
    const auxiliaryHeader = document.createElement('li');
    auxiliaryHeader.innerHTML = `<strong style="color: #2c3e50;">Вспомогательные помещения:</strong>`;
    breakdownListEl.appendChild(auxiliaryHeader);
    
    const auxiliaryRooms = [
        { name: 'Кухня', value: result.breakdown.kitchen },
        { name: 'Санузел', value: result.breakdown.bathroom },
        { name: 'Прихожая', value: result.breakdown.hallway }
    ];
    
    if (result.breakdown.storage > 0) {
        auxiliaryRooms.push({ name: 'Кладовая/гардеробная', value: result.breakdown.storage });
    }
    
    if (result.breakdown.study > 0) {
        auxiliaryRooms.push({ name: 'Кабинет/гостевая', value: result.breakdown.study });
    }
    
    auxiliaryRooms.forEach(room => {
        const li = document.createElement('li');
        li.innerHTML = `<strong>${room.name}:</strong> <span>${room.value} м²</span>`;
        breakdownListEl.appendChild(li);
    });
    
    // Дополнительные помещения (если есть)
    if (result.breakdown.additional.length > 0) {
        const additionalHeader = document.createElement('li');
        additionalHeader.innerHTML = `<strong style="color: #2c3e50;">Дополнительные зоны:</strong>`;
        breakdownListEl.appendChild(additionalHeader);
        
        result.breakdown.additional.forEach(item => {
            const li = document.createElement('li');
            li.innerHTML = `<strong>${item.split(':')[0]}:</strong> <span>${item.split(':')[1]}</span>`;
            breakdownListEl.appendChild(li);
        });
    }
    
    // Удаляем старый блок рекомендаций, если он существует
    const oldRecSection = document.querySelector('.recommendations');
    if (oldRecSection) {
        oldRecSection.remove();
    }
    
    // Создаем новый блок рекомендаций
    const recommendationsSection = document.createElement('div');
    recommendationsSection.className = 'recommendations';
    
    // Собираем уникальные рекомендации
    const uniqueRecommendations = [...new Set(result.recommendations)];
    
    recommendationsSection.innerHTML = `
        <h3><i class="fas fa-lightbulb"></i> Рекомендации и примечания</h3>
        <ul id="recommendationsList">
            ${uniqueRecommendations.map(rec => `<li><i class="fas fa-check-circle"></i> ${rec}</li>`).join('')}
            <li><i class="fas fa-globe"></i> <strong>Климатическая зона:</strong> ${getClimateName(result.climate)}</li>
            <li><i class="fas fa-layer-group"></i> <strong>Уровень комфорта:</strong> ${result.comfortLevel === 'min' ? 'Минимум (по норме)' : result.comfortLevel === 'comfort' ? 'Комфорт' : 'Простор'}</li>
            ${result.hasParking ? '<li><i class="fas fa-car"></i> <strong>Парковка:</strong> Учтена в рекомендациях</li>' : ''}
        </ul>
    `;
    
    // Вставляем рекомендации после детализации
    resultSection.appendChild(recommendationsSection);
    
    // Показываем блок с результатами с анимацией
    resultSection.style.display = 'block';
    resultSection.style.animation = 'fadeIn 0.5s ease-out';
}

// Функция сброса дополнительных параметров
function resetOptionalParams() {
    // Сбрасываем все дополнительные чекбоксы
    document.querySelectorAll('.optional-group input[type="checkbox"]').forEach(cb => {
        cb.checked = false;
    });
    
    // Сбрасываем климатическую зону к стандартной
    document.getElementById('climate').value = 'moderate';
    
    // Показываем уведомление
    showNotification('Дополнительные параметры сброшены!', 'info');
}

// Функция показа уведомления
function showNotification(message, type = 'info') {
    // Создаем элемент уведомления
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        background: ${type === 'info' ? '#3498db' : type === 'success' ? '#2ecc71' : '#e74c3c'};
        color: white;
        border-radius: 8px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        z-index: 1000;
        animation: slideIn 0.3s ease-out;
    `;
    
    document.body.appendChild(notification);
    
    // Удаляем уведомление через 3 секунды
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Добавляем CSS анимации
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
    @keyframes fadeIn {
        from { opacity: 0; transform: translateY(20px); }
        to { opacity: 1; transform: translateY(0); }
    }
`;
document.head.appendChild(style);

// Обработчик клика на кнопку расчета
calculateBtn.addEventListener('click', function() {
    // Добавляем анимацию нажатия
    this.style.transform = 'scale(0.98)';
    setTimeout(() => {
        this.style.transform = '';
    }, 150);
    
    // Рассчитываем и показываем результат
    try {
        const result = calculateOptimalArea();
        displayResults(result);
        showNotification('Расчёт выполнен успешно!', 'success');
        
        // Прокручиваем к результатам только при нажатии кнопки
        setTimeout(() => {
            resultSection.scrollIntoView({ 
                behavior: 'smooth', 
                block: 'start',
                inline: 'nearest'
            });
        }, 100);
        
    } catch (error) {
        console.error('Ошибка расчёта:', error);
        showNotification('Произошла ошибка при расчёте', 'error');
    }
});

// Создаем и добавляем кнопку сброса
const resetBtn = document.createElement('button');
resetBtn.id = 'resetOptionalBtn';
resetBtn.innerHTML = '<i class="fas fa-redo"></i> Сбросить дополнительные параметры';
resetBtn.style.cssText = `
    width: 100%;
    padding: 12px;
    background: linear-gradient(to right, #95a5a6, #7f8c8d);
    color: white;
    border: none;
    border-radius: 8px;
    font-size: 1rem;
    font-weight: bold;
    cursor: pointer;
    transition: all 0.3s;
    margin-top: 10px;
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 10px;
`;

resetBtn.addEventListener('mouseenter', function() {
    this.style.transform = 'translateY(-2px)';
    this.style.boxShadow = '0 5px 10px rgba(0,0,0,0.2)';
});

resetBtn.addEventListener('mouseleave', function() {
    this.style.transform = '';
    this.style.boxShadow = '';
});

resetBtn.addEventListener('click', resetOptionalParams);

calculateBtn.parentNode.appendChild(resetBtn);

window.addEventListener('DOMContentLoaded', function() {
    resultSection.style.display = 'none';

});

