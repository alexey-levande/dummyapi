const { createApp } = Vue;
const { createRouter, createWebHashHistory } = VueRouter;

// Import components
const LoginPage = {
    template: `
        <div class="login-container">
            <div class="login-box">
                <h2>Video API Login</h2>
                <div v-if="loginError" class="error-message">{{ loginError }}</div>
                <form @submit.prevent="handleLogin">
                    <div class="form-group">
                        <label for="email">Email:</label>
                        <input 
                            id="email" 
                            v-model="email" 
                            type="email" 
                            placeholder="Enter your email"
                            :disabled="isLoading"
                            required
                        >
                    </div>
                    <div class="form-group">
                        <label for="password">Password:</label>
                        <input 
                            id="password" 
                            v-model="password" 
                            type="password" 
                            placeholder="Enter your password"
                            :disabled="isLoading"
                            required
                        >
                    </div>
                    <button type="submit" class="btn btn-primary btn-block" :disabled="isLoading">
                        {{ isLoading ? 'Logging in...' : 'Login' }}
                    </button>
                </form>
                <div class="login-info">
                    <p><strong>API Endpoint:</strong></p>
                    <p>POST /api/v1/login</p>
                    <p><strong>Note:</strong> This endpoint always returns "Invalid email or password"</p>
                </div>
            </div>
        </div>
    `,
    data() {
        return {
            email: '',
            password: '',
            loginError: '',
            isLoading: false
        };
    },
    methods: {
        async handleLogin() {
            if (!this.email || !this.password) {
                this.loginError = 'Email and password are required';
                setTimeout(() => {
                    this.loginError = '';
                }, 3000);
                return;
            }

            this.isLoading = true;
            this.loginError = '';

            try {
                // Prepare credentials
                const credentials = {
                    email: this.email,
                    password: this.password
                };
                
                console.log('Sending login request to /api/v1/login with credentials:', {
                    email: credentials.email,
                    password: '****' // Log masked password for security
                });

                // Call API login endpoint
                const response = await fetch('/api/v1/login', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(credentials)
                });

                console.log('Login response status:', response.status);
                const data = await response.json();
                console.log('Login response data:', data);

                if (response.ok) {
                    // Store auth token in localStorage
                    localStorage.setItem('authToken', data.token || 'valid-token');
                    localStorage.setItem('userEmail', this.email);
                    console.log('Login successful, redirecting to home');
                    this.$router.push('/home');
                } else {
                    // Show error message from API
                    this.loginError = data.message || 'Invalid email or password';
                    console.log('Login failed:', this.loginError);
                    setTimeout(() => {
                        this.loginError = '';
                    }, 3000);
                }
            } catch (error) {
                console.error('Login error:', error);
                this.loginError = 'Failed to connect to login service. Please try again.';
                setTimeout(() => {
                    this.loginError = '';
                }, 3000);
            } finally {
                this.isLoading = false;
            }
        }
    }
};

const HomePage = {
    template: `
        <div class="page-container">
            <div class="hero">
                <div class="hero-content">
                    <h1>Video Processing & Webcam Management</h1>
                    <p>Professional API for managing online webcams and processing video streams</p>
                    <button @click="goToWebcams" class="btn btn-primary btn-large">View Webcams</button>
                </div>
            </div>
            
            <div class="features">
                <h2>Key Features</h2>
                <div class="feature-grid">
                    <div class="feature-card">
                        <h3>🎥 Webcam Management</h3>
                        <p>Manage multiple webcam devices and monitor their status in real-time</p>
                    </div>
                    <div class="feature-card">
                        <h3>📺 Live Streaming</h3>
                        <p>Stream video content with high reliability and low latency</p>
                    </div>
                    <div class="feature-card">
                        <h3>🎬 Recording</h3>
                        <p>Automatically record video streams and manage recordings</p>
                    </div>
                    <div class="feature-card">
                        <h3>⚙️ Processing</h3>
                        <p>Advanced video analytics and processing capabilities</p>
                    </div>
                </div>
            </div>
        </div>
    `,
    methods: {
        goToWebcams() {
            this.$router.push('/webcams');
        }
    }
};

const AboutPage = {
    template: `
        <div class="page-container">
            <div class="page-header">
                <h1>About Us</h1>
            </div>
            
            <div class="content">
                <h2>Welcome to Video Processing & Webcam Management Platform</h2>
                <p>
                    Our platform provides a comprehensive solution for managing online webcams, 
                    processing video streams, and recording video content. With powerful APIs 
                    and intuitive interfaces, we make video management simple and efficient.
                </p>
                
                <h2>Our Mission</h2>
                <p>
                    To provide reliable, scalable, and easy-to-use video management solutions 
                    for businesses and organizations of all sizes.
                </p>
                
                <h2>Our Vision</h2>
                <p>
                    To become the leading platform for video processing and webcam management, 
                    enabling seamless integration across all industry sectors.
                </p>
                
                <h2>Why Choose Us?</h2>
                <ul class="feature-list">
                    <li>✓ Reliable and stable video streaming infrastructure</li>
                    <li>✓ Easy-to-use RESTful API for integration</li>
                    <li>✓ Real-time monitoring and analytics</li>
                    <li>✓ Secure authentication and authorization</li>
                    <li>✓ 24/7 technical support</li>
                    <li>✓ Scalable to handle millions of video streams</li>
                </ul>
            </div>
        </div>
    `
};

const ServicesPage = {
    template: `
        <div class="page-container">
            <div class="page-header">
                <h1>Our Services</h1>
            </div>
            
            <div class="services-grid">
                <div class="service-card">
                    <h3>Webcam Management</h3>
                    <p>
                        Monitor and manage multiple webcams across different locations. 
                        Track status, configure settings, and control devices remotely.
                    </p>
                    <ul>
                        <li>Real-time status monitoring</li>
                        <li>Remote device configuration</li>
                        <li>Multi-location support</li>
                        <li>Device health checks</li>
                    </ul>
                </div>
                
                <div class="service-card">
                    <h3>Live Streaming</h3>
                    <p>
                        Stream video content with minimal latency and maximum reliability. 
                        Support for multiple concurrent streams and protocols.
                    </p>
                    <ul>
                        <li>Low-latency streaming</li>
                        <li>Multi-protocol support (RTMP, HLS, DASH)</li>
                        <li>Adaptive bitrate</li>
                        <li>CDN integration</li>
                    </ul>
                </div>
                
                <div class="service-card">
                    <h3>Recording & Storage</h3>
                    <p>
                        Automatically record video streams and store them securely. 
                        Manage recordings with flexible retention policies.
                    </p>
                    <ul>
                        <li>Automatic recording</li>
                        <li>Cloud and local storage</li>
                        <li>Retention management</li>
                        <li>Quick retrieval and playback</li>
                    </ul>
                </div>
                
                <div class="service-card">
                    <h3>Video Analytics</h3>
                    <p>
                        Process video streams with advanced analytics. 
                        Detect objects, track movements, and generate insights.
                    </p>
                    <ul>
                        <li>Object detection</li>
                        <li>Motion tracking</li>
                        <li>Behavior analysis</li>
                        <li>Real-time alerts</li>
                    </ul>
                </div>
                
                <div class="service-card">
                    <h3>API Integration</h3>
                    <p>
                        Easy-to-use RESTful API for integrating video management 
                        into your applications and workflows.
                    </p>
                    <ul>
                        <li>RESTful endpoints</li>
                        <li>WebSocket support</li>
                        <li>SDKs for popular languages</li>
                        <li>Comprehensive documentation</li>
                    </ul>
                </div>
                
                <div class="service-card">
                    <h3>Support & Consulting</h3>
                    <p>
                        Professional support team available 24/7 to assist with 
                        integration, configuration, and troubleshooting.
                    </p>
                    <ul>
                        <li>24/7 technical support</li>
                        <li>Implementation assistance</li>
                        <li>Custom solutions</li>
                        <li>Training and documentation</li>
                    </ul>
                </div>
            </div>
        </div>
    `
};

const WebcamsPage = {
    template: `
        <div class="page-container">
            <div class="page-header">
                <h1>Webcams</h1>
                <p>Manage your online webcams and video streams</p>
            </div>
            
            <div class="webcams-actions">
                <button @click="toggleAddForm" class="btn btn-primary">{{ showAddForm ? 'Cancel' : 'Add Webcam' }}</button>
            </div>
            
            <div v-if="showAddForm" class="add-webcam-form">
                <h3>Add New Webcam</h3>
                <form @submit.prevent="addWebcam">
                    <div class="form-group">
                        <label for="name">Webcam Name:</label>
                        <input id="name" v-model="newWebcam.name" type="text" required>
                    </div>
                    <div class="form-group">
                        <label for="location">Location:</label>
                        <input id="location" v-model="newWebcam.location" type="text" required>
                    </div>
                    <div class="form-group">
                        <label for="url">Stream URL:</label>
                        <input id="url" v-model="newWebcam.url" type="url" required>
                    </div>
                    <button type="submit" class="btn btn-success">Add Webcam</button>
                </form>
            </div>
            
            <div class="webcams-grid">
                <div v-for="webcam in webcams" :key="webcam.id" class="webcam-card">
                    <div class="webcam-header">
                        <h3>{{ webcam.name }}</h3>
                        <span class="status" :class="webcam.status">{{ webcam.status }}</span>
                    </div>
                    <div class="webcam-info">
                        <p><strong>Location:</strong> {{ webcam.location }}</p>
                        <p><strong>Stream URL:</strong> {{ webcam.url }}</p>
                        <p><strong>Resolution:</strong> {{ webcam.resolution }}</p>
                        <p><strong>FPS:</strong> {{ webcam.fps }}</p>
                    </div>
                    <div class="webcam-actions">
                        <button @click="startStream(webcam.id)" class="btn btn-sm btn-primary">Start</button>
                        <button @click="stopStream(webcam.id)" class="btn btn-sm btn-secondary">Stop</button>
                        <button @click="deleteWebcam(webcam.id)" class="btn btn-sm btn-danger">Delete</button>
                    </div>
                </div>
            </div>
            
            <div v-if="webcams.length === 0 && !showAddForm" class="empty-state">
                <p>No webcams configured yet. Add your first webcam to get started!</p>
            </div>
        </div>
    `,
    data() {
        return {
            showAddForm: false,
            newWebcam: {
                name: '',
                location: '',
                url: ''
            },
            webcams: [
                {
                    id: 1,
                    name: 'Front Entrance',
                    location: 'Building A',
                    url: 'rtmp://example.com/live/entrance',
                    status: 'online',
                    resolution: '1920x1080',
                    fps: 30
                },
                {
                    id: 2,
                    name: 'Parking Lot',
                    location: 'Main Lot',
                    url: 'rtmp://example.com/live/parking',
                    status: 'online',
                    resolution: '1920x1080',
                    fps: 25
                },
                {
                    id: 3,
                    name: 'Conference Room',
                    location: 'Building B',
                    url: 'rtmp://example.com/live/conference',
                    status: 'offline',
                    resolution: '1280x720',
                    fps: 30
                }
            ]
        };
    },
    methods: {
        toggleAddForm() {
            this.showAddForm = !this.showAddForm;
        },
        addWebcam() {
            if (this.newWebcam.name && this.newWebcam.location && this.newWebcam.url) {
                const newId = Math.max(...this.webcams.map(w => w.id), 0) + 1;
                this.webcams.push({
                    id: newId,
                    name: this.newWebcam.name,
                    location: this.newWebcam.location,
                    url: this.newWebcam.url,
                    status: 'offline',
                    resolution: '1920x1080',
                    fps: 30
                });
                this.newWebcam = { name: '', location: '', url: '' };
                this.showAddForm = false;
                alert('Webcam added successfully!');
            }
        },
        deleteWebcam(id) {
            if (confirm('Are you sure you want to delete this webcam?')) {
                this.webcams = this.webcams.filter(w => w.id !== id);
            }
        },
        startStream(id) {
            const webcam = this.webcams.find(w => w.id === id);
            if (webcam) {
                webcam.status = 'online';
                alert(`Started streaming: ${webcam.name}`);
            }
        },
        stopStream(id) {
            const webcam = this.webcams.find(w => w.id === id);
            if (webcam) {
                webcam.status = 'offline';
                alert(`Stopped streaming: ${webcam.name}`);
            }
        }
    }
};

const ContactPage = {
    template: `
        <div class="page-container">
            <div class="page-header">
                <h1>Contact Us</h1>
                <p>We'd love to hear from you</p>
            </div>
            
            <div class="contact-container">
                <div class="contact-info">
                    <div class="info-item">
                        <h3>📧 Email</h3>
                        <p>support@example.com</p>
                        <p>info@example.com</p>
                    </div>
                    <div class="info-item">
                        <h3>📞 Phone</h3>
                        <p>+1 (555) 123-4567</p>
                        <p>+1 (555) 987-6543</p>
                    </div>
                    <div class="info-item">
                        <h3>📍 Address</h3>
                        <p>123 Tech Street</p>
                        <p>San Francisco, CA 94105</p>
                        <p>USA</p>
                    </div>
                    <div class="info-item">
                        <h3>🕒 Business Hours</h3>
                        <p>Monday - Friday: 9:00 AM - 6:00 PM</p>
                        <p>Saturday: 10:00 AM - 4:00 PM</p>
                        <p>Sunday: Closed</p>
                    </div>
                </div>
                
                <div class="contact-form-container">
                    <h2>Send us a Message</h2>
                    <form @submit.prevent="sendMessage">
                        <div class="form-group">
                            <label for="contact-name">Name:</label>
                            <input id="contact-name" v-model="form.name" type="text" required>
                        </div>
                        <div class="form-group">
                            <label for="contact-email">Email:</label>
                            <input id="contact-email" v-model="form.email" type="email" required>
                        </div>
                        <div class="form-group">
                            <label for="contact-subject">Subject:</label>
                            <input id="contact-subject" v-model="form.subject" type="text" required>
                        </div>
                        <div class="form-group">
                            <label for="contact-message">Message:</label>
                            <textarea id="contact-message" v-model="form.message" rows="5" required></textarea>
                        </div>
                        <button type="submit" class="btn btn-primary btn-block">Send Message</button>
                    </form>
                    <div v-if="messageSuccess" class="success-message">
                        Message sent successfully! We'll get back to you soon.
                    </div>
                </div>
            </div>
        </div>
    `,
    data() {
        return {
            form: {
                name: '',
                email: '',
                subject: '',
                message: ''
            },
            messageSuccess: false
        };
    },
    methods: {
        sendMessage() {
            if (this.form.name && this.form.email && this.form.subject && this.form.message) {
                this.messageSuccess = true;
                this.form = { name: '', email: '', subject: '', message: '' };
                setTimeout(() => {
                    this.messageSuccess = false;
                }, 3000);
            }
        }
    }
};

// Define routes
const routes = [
    { path: '/', redirect: '/home' },
    { path: '/login', component: LoginPage },
    { path: '/home', component: HomePage },
    { path: '/about', component: AboutPage },
    { path: '/services', component: ServicesPage },
    { path: '/webcams', component: WebcamsPage },
    { path: '/contact', component: ContactPage }
];

// Create router
const router = createRouter({
    history: createWebHashHistory(),
    routes
});

// Navigation guard to check authentication
router.beforeEach((to, from, next) => {
    const isAuthenticated = localStorage.getItem('authToken');
    const publicRoutes = ['/login'];
    
    if (publicRoutes.includes(to.path)) {
        next();
    } else if (!isAuthenticated && to.path !== '/login') {
        next('/login');
    } else {
        next();
    }
});

// Main App Component
const app = createApp({
    template: `
        <div class="app">
            <nav class="navbar" v-if="isAuthenticated">
                <div class="navbar-container">
                    <div class="navbar-brand">
                        <router-link to="/home" class="logo">📹 VideoAPI</router-link>
                    </div>
                    <ul class="nav-menu">
                        <li><router-link to="/home" class="nav-link">Home</router-link></li>
                        <li><router-link to="/about" class="nav-link">About</router-link></li>
                        <li><router-link to="/services" class="nav-link">Services</router-link></li>
                        <li><router-link to="/webcams" class="nav-link">Webcams</router-link></li>
                        <li><router-link to="/contact" class="nav-link">Contact</router-link></li>
                    </ul>
                    <div class="navbar-right">
                        <span class="user-info">{{ userEmail }}</span>
                        <button @click="logout" class="btn btn-logout">Logout</button>
                    </div>
                </div>
            </nav>
            
            <main class="main-content">
                <router-view></router-view>
            </main>
            
            <footer class="footer" v-if="isAuthenticated">
                <div class="footer-content">
                    <p>&copy; 2026 Video Processing & Webcam Management. All rights reserved.</p>
                    <p>Contact: info@example.com | Phone: +1 (555) 123-4567</p>
                </div>
            </footer>
        </div>
    `,
    computed: {
        isAuthenticated() {
            return localStorage.getItem('authToken') !== null;
        },
        userEmail() {
            return localStorage.getItem('userEmail') || 'User';
        }
    },
    methods: {
        logout() {
            // Call API logout endpoint
            fetch('/api/v1/logout', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                }
            })
            .then(response => {
                // Clear auth data regardless of response
                localStorage.removeItem('authToken');
                localStorage.removeItem('userEmail');
                this.$router.push('/login');
            })
            .catch(error => {
                console.error('Logout error:', error);
                // Still clear auth data on error
                localStorage.removeItem('authToken');
                localStorage.removeItem('userEmail');
                this.$router.push('/login');
            });
        }
    }
});

app.use(router);
app.mount('#app');
