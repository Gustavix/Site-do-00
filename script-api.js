// Configuração das redes sociais
const socialLinks = {
    discord: 'https://discord.gg/seu-servidor', // Substitua pelo seu link do Discord
    youtube: 'https://www.youtube.com/channel/UCyTWC8F_ePRF7G6GSBSbSEQ', // Canal do YouTube
    instagram: 'https://www.instagram.com/gustavo._fg/' // Perfil do Instagram
};

// DOM Elements
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');
const navLinks = document.querySelectorAll('.nav-link');
const contactForm = document.getElementById('contactForm');
const socialLinksElements = document.querySelectorAll('.social-link');

// Mobile Navigation Toggle
hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navMenu.classList.toggle('active');
});

// Close mobile menu when clicking on a link
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
    });
});

// Smooth scrolling for navigation links
navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = link.getAttribute('href');
        const targetSection = document.querySelector(targetId);
        
        if (targetSection) {
            const headerHeight = document.querySelector('.header').offsetHeight;
            const targetPosition = targetSection.offsetTop - headerHeight;
            
            window.scrollTo({
                top: targetPosition,
                behavior: 'smooth'
            });
        }
    });
});

// Header scroll effect
window.addEventListener('scroll', () => {
    const header = document.querySelector('.header');
    if (window.scrollY > 100) {
        header.style.background = 'rgba(255, 255, 255, 0.98)';
        header.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.1)';
    } else {
        header.style.background = 'rgba(255, 255, 255, 0.95)';
        header.style.boxShadow = 'none';
    }
});

// Social links integration
socialLinksElements.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const platform = link.getAttribute('data-platform');
        const url = socialLinks[platform];
        
        if (url) {
            // Abre em nova aba
            window.open(url, '_blank', 'noopener,noreferrer');
            
            // Adiciona efeito visual
            link.style.transform = 'scale(0.95)';
            setTimeout(() => {
                link.style.transform = '';
            }, 150);
        }
    });
});

// Sistema de API para contatos
class ContactAPI {
    constructor(baseURL = '') {
        this.baseURL = baseURL;
    }

    async saveContact(contactData) {
        try {
            const response = await fetch(`${this.baseURL}/api/contacts`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(contactData)
            });

            const result = await response.json();
            
            if (!response.ok) {
                throw new Error(result.error || 'Erro ao salvar contato');
            }

            return result;
        } catch (error) {
            console.error('❌ Erro na API:', error);
            return { success: false, error: error.message };
        }
    }

    async getAllContacts() {
        try {
            const response = await fetch(`${this.baseURL}/api/contacts`);
            const result = await response.json();
            
            if (!response.ok) {
                throw new Error(result.error || 'Erro ao buscar contatos');
            }

            return result;
        } catch (error) {
            console.error('❌ Erro na API:', error);
            return { success: false, error: error.message };
        }
    }

    async getContactStats() {
        try {
            const response = await fetch(`${this.baseURL}/api/contacts/stats`);
            const result = await response.json();
            
            if (!response.ok) {
                throw new Error(result.error || 'Erro ao buscar estatísticas');
            }

            return result;
        } catch (error) {
            console.error('❌ Erro na API:', error);
            return { success: false, error: error.message };
        }
    }

    async updateContactStatus(id, status) {
        try {
            const response = await fetch(`${this.baseURL}/api/contacts/${id}/status`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ status })
            });

            const result = await response.json();
            
            if (!response.ok) {
                throw new Error(result.error || 'Erro ao atualizar contato');
            }

            return result;
        } catch (error) {
            console.error('❌ Erro na API:', error);
            return { success: false, error: error.message };
        }
    }

    async deleteContact(id) {
        try {
            const response = await fetch(`${this.baseURL}/api/contacts/${id}`, {
                method: 'DELETE'
            });

            const result = await response.json();
            
            if (!response.ok) {
                throw new Error(result.error || 'Erro ao deletar contato');
            }

            return result;
        } catch (error) {
            console.error('❌ Erro na API:', error);
            return { success: false, error: error.message };
        }
    }
}

// Inicializa a API
const contactAPI = new ContactAPI();

// Contact form handling
contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = new FormData(contactForm);
    const name = formData.get('name');
    const email = formData.get('email');
    const message = formData.get('message');
    
    // Validação básica
    if (!name || !email || !message) {
        showNotification('Por favor, preencha todos os campos.', 'error');
        return;
    }
    
    if (!isValidEmail(email)) {
        showNotification('Por favor, insira um email válido.', 'error');
        return;
    }
    
    const submitButton = contactForm.querySelector('button[type="submit"]');
    const originalText = submitButton.textContent;
    
    submitButton.textContent = 'Enviando...';
    submitButton.disabled = true;
    
    try {
        // Salva no banco de dados via API
        const result = await contactAPI.saveContact({ name, email, message });
        
        if (result.success) {
            showNotification('Mensagem enviada com sucesso! Entrarei em contato em breve.', 'success');
            contactForm.reset();
            
            // Mostra estatísticas no console
            const statsResult = await contactAPI.getContactStats();
            if (statsResult.success) {
                console.log('📊 Estatísticas dos contatos:', statsResult.stats);
            }
        } else {
            showNotification(result.error || 'Erro ao salvar mensagem. Tente novamente.', 'error');
        }
    } catch (error) {
        console.error('Erro:', error);
        showNotification('Erro de conexão. Verifique se o servidor está rodando.', 'error');
    } finally {
        submitButton.textContent = originalText;
        submitButton.disabled = false;
    }
});

// Email validation
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Notification system
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-message">${message}</span>
            <button class="notification-close">&times;</button>
        </div>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
        z-index: 10000;
        transform: translateX(100%);
        transition: transform 0.3s ease;
        max-width: 400px;
    `;
    
    notification.querySelector('.notification-content').style.cssText = `
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 1rem;
    `;
    
    notification.querySelector('.notification-close').style.cssText = `
        background: none;
        border: none;
        color: white;
        font-size: 1.5rem;
        cursor: pointer;
        padding: 0;
        width: 24px;
        height: 24px;
        display: flex;
        align-items: center;
        justify-content: center;
    `;
    
    // Add to DOM
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Close button functionality
    notification.querySelector('.notification-close').addEventListener('click', () => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            notification.remove();
        }, 300);
    });
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                notification.remove();
            }, 300);
        }
    }, 5000);
}

// Funções administrativas para gerenciar contatos
async function showContactStats() {
    const result = await contactAPI.getContactStats();
    if (result.success) {
        console.log('📊 Estatísticas dos Contatos:');
        console.log(`   Total: ${result.stats.total}`);
        console.log(`   Novos: ${result.stats.new}`);
        console.log(`   Contatados: ${result.stats.contacted}`);
        console.log(`   Arquivados: ${result.stats.archived}`);
    } else {
        console.error('❌ Erro ao buscar estatísticas:', result.error);
    }
}

async function listAllContacts() {
    const result = await contactAPI.getAllContacts();
    if (result.success) {
        console.log('📋 Lista de Contatos:');
        result.contacts.forEach((contact, index) => {
            console.log(`${index + 1}. ${contact.name} (${contact.email}) - ${contact.status} - ${new Date(contact.created_at).toLocaleString()}`);
        });
    } else {
        console.error('❌ Erro ao buscar contatos:', result.error);
    }
}

// Adiciona funções globais para facilitar o acesso
window.contactAPI = contactAPI;
window.showContactStats = showContactStats;
window.listAllContacts = listAllContacts;

// Intersection Observer for animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('fade-in-up');
        }
    });
}, observerOptions);

// Observe elements for animation
const animateElements = document.querySelectorAll('.project-card, .stat, .contact-method, .about-text, .about-stats');
animateElements.forEach(el => {
    observer.observe(el);
});

// Typing effect for hero title
function typeWriter(element, text, speed = 100) {
    let i = 0;
    element.innerHTML = '';
    
    function type() {
        if (i < text.length) {
            element.innerHTML += text.charAt(i);
            i++;
            setTimeout(type, speed);
        }
    }
    
    type();
}

// Initialize typing effect when page loads
window.addEventListener('load', () => {
    const heroTitle = document.querySelector('.hero-title');
    if (heroTitle) {
        const originalText = heroTitle.textContent;
        typeWriter(heroTitle, originalText, 50);
    }
    
    // Add loaded class
    document.body.classList.add('loaded');
});

// Parallax effect for hero section
window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const hero = document.querySelector('.hero');
    const rate = scrolled * -0.5;
    
    if (hero) {
        hero.style.transform = `translateY(${rate}px)`;
    }
});

// Active navigation link highlighting
window.addEventListener('scroll', () => {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');
    
    let current = '';
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if (window.pageYOffset >= (sectionTop - 200)) {
            current = section.getAttribute('id');
        }
    });
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
});

// Add active class styles
const style = document.createElement('style');
style.textContent = `
    .nav-link.active {
        color: #4f46e5 !important;
    }
    
    .nav-link.active::after {
        width: 100% !important;
    }
    
    .hamburger.active span:nth-child(1) {
        transform: rotate(-45deg) translate(-5px, 6px);
    }
    
    .hamburger.active span:nth-child(2) {
        opacity: 0;
    }
    
    .hamburger.active span:nth-child(3) {
        transform: rotate(45deg) translate(-5px, -6px);
    }
`;
document.head.appendChild(style);

// Project card hover effects
document.querySelectorAll('.project-card').forEach(card => {
    card.addEventListener('mouseenter', () => {
        card.style.transform = 'translateY(-10px) scale(1.02)';
    });
    
    card.addEventListener('mouseleave', () => {
        card.style.transform = 'translateY(0) scale(1)';
    });
});

// Skill tags animation
document.querySelectorAll('.skill-tag').forEach((tag, index) => {
    tag.style.animationDelay = `${index * 0.1}s`;
    tag.style.animation = 'fadeInUp 0.6s ease forwards';
});

// Add loading animation
window.addEventListener('load', () => {
    document.body.classList.add('loaded');
});

// Add loaded class styles
const loadedStyle = document.createElement('style');
loadedStyle.textContent = `
    body {
        opacity: 0;
        transition: opacity 0.5s ease;
    }
    
    body.loaded {
        opacity: 1;
    }
`;
document.head.appendChild(loadedStyle);

// Console message
console.log(`
🚀 Site Pessoal Carregado!
📧 Discord: ${socialLinks.discord}
📺 YouTube: ${socialLinks.youtube}
📷 Instagram: ${socialLinks.instagram}

💾 Sistema de Banco de Dados com API Ativo!
📊 Comandos disponíveis no console:
   - showContactStats() - Ver estatísticas
   - listAllContacts() - Listar todos os contatos
   - contactAPI.getAllContacts() - Acessar API diretamente

Desenvolvido com ❤️
`);

// Service Worker registration (for future PWA features)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // Uncomment when you have a service worker file
        // navigator.serviceWorker.register('/sw.js')
        //     .then(registration => console.log('SW registered'))
        //     .catch(error => console.log('SW registration failed'));
    });
}
