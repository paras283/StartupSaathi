import { MongoClient } from 'mongodb';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { NextResponse } from 'next/server';

const MONGO_URL = process.env.MONGO_URL;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

let cachedClient = null;

async function connectToDatabase() {
  if (cachedClient) {
    return cachedClient;
  }
  
  const client = await MongoClient.connect(MONGO_URL);
  cachedClient = client;
  return client;
}

function verifyToken(request) {
  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  
  const token = authHeader.substring(7);
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    return decoded;
  } catch (error) {
    return null;
  }
}

// Sample case studies data
const sampleCaseStudies = [
  {
    id: uuidv4(),
    title: "From Village Farm to ₹50 Crore AgriTech Startup",
    description: "How a farmer's son from rural Maharashtra built a successful agricultural marketplace connecting farmers directly to urban markets, eliminating middlemen and increasing farmer profits by 40%.",
    industry: "Agriculture",
    businessStage: "Growth",
    fullStory: "Rajesh Patil, born in a small village in Satara district, witnessed his father struggle with low crop prices due to multiple middlemen. After completing his engineering degree, instead of seeking city jobs, he returned home with a vision. He started by connecting 10 local farmers to direct buyers in Pune using WhatsApp. Within 6 months, he onboarded 200 farmers and built a simple mobile app. The key strategies that worked: 1) Building trust through transparency in pricing, 2) Providing free logistics for the first month, 3) Quality certification partnerships with local agricultural universities, 4) Payment within 24 hours to farmers. Today, the platform serves 50,000 farmers across 5 states.",
    strategies: [
      "Start hyperlocal - focus on one district before expanding",
      "Build trust through transparent pricing models",
      "Leverage existing communication channels (WhatsApp) before building expensive tech",
      "Partner with local institutions for credibility",
      "Solve payment delays - farmers' biggest pain point"
    ],
    metrics: {
      initialInvestment: "₹5 Lakhs (Personal Savings)",
      timeToBreakeven: "18 months",
      currentRevenue: "₹50 Crore annually",
      teamSize: "45 employees"
    },
    imageUrl: "https://images.unsplash.com/photo-1625246333195-78d9c38ad449",
    location: "Satara, Maharashtra",
    founder: "Rajesh Patil",
    createdAt: new Date()
  },
  {
    id: uuidv4(),
    title: "Handloom to Global: ₹25 Crore Fashion Brand from Bhagalpur",
    description: "A silk weaver's daughter transformed traditional Bhagalpur silk into a premium fashion brand exported to 15 countries, preserving local craftsmanship while creating 500+ jobs.",
    industry: "Fashion & Textiles",
    businessStage: "Scale-up",
    fullStory: "Priya Sharma grew up watching her father weave exquisite Tussar silk, selling at throwaway prices to local traders. After her MBA, she decided to cut out intermediaries and sell directly to consumers. She started with Instagram, showcasing the weaving process and stories of artisans. Her first viral post got 500k views. Key strategies: 1) Storytelling through social media - showing the art behind the fabric, 2) Starting with made-to-order to minimize inventory risk, 3) Collaborating with fashion influencers for credibility, 4) Ensuring artisans get 3x their previous earnings, 5) Building an online community of conscious consumers. The brand now exports to USA, UK, Germany, and Australia.",
    industry: "Fashion & Textiles",
    businessStage: "Scale-up",
    strategies: [
      "Use social media for storytelling and brand building (zero cost marketing)",
      "Start with made-to-order model to reduce capital requirements",
      "Collaborate with influencers for market access",
      "Fair wages to artisans = authentic brand story = loyal customers",
      "Participate in government export promotion schemes"
    ],
    metrics: {
      initialInvestment: "₹3 Lakhs",
      timeToBreakeven: "12 months",
      currentRevenue: "₹25 Crore annually",
      teamSize: "15 core + 500 artisan partners"
    },
    imageUrl: "https://images.unsplash.com/photo-1610464327437-2c52e8bf96dd",
    location: "Bhagalpur, Bihar",
    founder: "Priya Sharma",
    createdAt: new Date()
  },
  {
    id: uuidv4(),
    title: "EdTech for Rural India: From Coaching Class to ₹100 Crore Valuation",
    description: "A small-town teacher built an affordable online learning platform focused on vernacular content, now serving 5 million students from tier 2 and tier 3 cities.",
    industry: "Education & EdTech",
    businessStage: "Scale-up",
    fullStory: "Amit Kumar ran a small coaching center in Kota, but saw most students struggling with English-medium content. He started creating Hindi video lessons on YouTube in 2018. When his channel hit 100k subscribers in 6 months, he realized the massive demand for vernacular education. He built a simple mobile app with affordable subscription plans (₹99/month). Key strategies: 1) Focus on vernacular languages (Hindi, Telugu, Tamil) ignored by big players, 2) Micro-pricing for rural affordability, 3) Offline video download for poor internet areas, 4) Teachers from small towns who understand student psychology, 5) Community learning features for motivation. The startup recently raised Series B funding.",
    industry: "Education & EdTech",
    businessStage: "Scale-up",
    strategies: [
      "Identify underserved segments (vernacular students) ignored by competition",
      "Micro-pricing strategy - make it affordable for target audience",
      "Build for constraints (offline mode for poor connectivity)",
      "Leverage free platforms (YouTube) for validation before building tech",
      "Community features for engagement and retention"
    ],
    metrics: {
      initialInvestment: "₹10 Lakhs (Savings + Family)",
      timeToBreakeven: "24 months",
      currentRevenue: "₹40 Crore annually",
      teamSize: "120 employees"
    },
    imageUrl: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f",
    location: "Kota, Rajasthan",
    founder: "Amit Kumar",
    createdAt: new Date()
  },
  {
    id: uuidv4(),
    title: "HealthTech Pioneer: Telemedicine Network in Rural Madhya Pradesh",
    description: "A doctor from Gwalior created a telemedicine network connecting rural patients with specialist doctors, processing 10,000+ consultations monthly across 200 villages.",
    industry: "Healthcare & HealthTech",
    businessStage: "Growth",
    fullStory: "Dr. Meera Verma, after completing her MBMS, worked in a rural hospital and saw patients traveling 100+ km for specialist consultations. She started with a simple WhatsApp group connecting patients with doctors. Within weeks, demand exploded. She then partnered with local medical shops to set up 'tele-clinics' - small rooms with internet and basic equipment. Key strategies: 1) Partnering with existing local businesses (medical shops) instead of setting up infrastructure, 2) Training local health workers as facilitators, 3) Affordable consultation fees (₹50-100), 4) Prescription delivery through partner pharmacies, 5) Government scheme integration for free consultations. The network now covers 200 villages.",
    industry: "Healthcare & HealthTech",
    businessStage: "Growth",
    strategies: [
      "Partner with existing local infrastructure (shops, clinics) to reduce costs",
      "Train and employ local people as facilitators - creates jobs and trust",
      "Keep pricing affordable for rural population",
      "Integrate with government healthcare schemes",
      "Start with one district, perfect the model, then expand"
    ],
    metrics: {
      initialInvestment: "₹8 Lakhs",
      timeToBreakeven: "15 months",
      currentRevenue: "₹12 Crore annually",
      teamSize: "30 core + 200 facilitators"
    },
    imageUrl: "https://images.unsplash.com/photo-1576091160550-2173dba999ef",
    location: "Gwalior, Madhya Pradesh",
    founder: "Dr. Meera Verma",
    createdAt: new Date()
  },
  {
    id: uuidv4(),
    title: "Food Processing Success: From Kitchen to ₹15 Crore Snack Brand",
    description: "A homemaker from Indore turned her grandmother's recipes into a thriving packaged snacks business, now available in 5000+ retail stores across central India.",
    industry: "Food & Beverage",
    businessStage: "Growth",
    fullStory: "Sunita Joshi started making namkeen (savory snacks) at home and selling to local shops in Indore. Her unique recipes and hygiene standards made her products popular. She took a ₹2 lakh loan under MUDRA scheme, got FSSAI license, and started packaging professionally. Key strategies: 1) Started with consignment model (no payment upfront) to retailers, 2) Focused on product quality and hygiene (her USP), 3) Used local festivals and events for sampling, 4) Reinvested all profits for first 2 years, 5) Built relationships with distributors through trust and reliability. She now has an automated production unit and 5000+ retail points.",
    industry: "Food & Beverage",
    businessStage: "Growth",
    strategies: [
      "Start with consignment model to reduce retailer risk",
      "Focus on quality and hygiene as key differentiators",
      "Leverage government schemes (MUDRA, PMEGP) for initial capital",
      "Sampling at local events for customer acquisition",
      "Build distributor relationships through consistent quality and trust"
    ],
    metrics: {
      initialInvestment: "₹2 Lakhs (MUDRA loan)",
      timeToBreakeven: "10 months",
      currentRevenue: "₹15 Crore annually",
      teamSize: "40 employees"
    },
    imageUrl: "https://images.unsplash.com/photo-1599490659213-e2b9527bd087",
    location: "Indore, Madhya Pradesh",
    founder: "Sunita Joshi",
    createdAt: new Date()
  },
  {
    id: uuidv4(),
    title: "Logistics Innovation: Last-Mile Delivery Network in Northeast India",
    description: "A entrepreneur from Guwahati built a logistics network solving last-mile delivery challenges in Northeast India, now partnering with major e-commerce platforms.",
    industry: "Logistics & Transportation",
    businessStage: "Growth",
    fullStory: "Ravi Gogoi noticed e-commerce deliveries taking 2-3 weeks in Assam and neighboring states due to poor logistics. He started with two bikes and delivered packages in Guwahati. He then recruited unemployed youth from different districts as delivery partners. Key strategies: 1) Hyperlocal model - local youth knowing local geography, 2) Flexible pickup points (not just home delivery), 3) Cash on delivery support, 4) Partnership with local transport for inter-city movement, 5) Technology built ground-up for poor internet connectivity. Major e-commerce companies now use his network for NE India.",
    industry: "Logistics & Transportation",
    businessStage: "Growth",
    strategies: [
      "Employ local people who understand geography and culture",
      "Build technology for ground reality (low connectivity)",
      "Flexible delivery models suited to local needs",
      "Start B2C, then approach B2B clients once you prove efficiency",
      "Solve for a geography ignored by others"
    ],
    metrics: {
      initialInvestment: "₹5 Lakhs",
      timeToBreakeven: "14 months",
      currentRevenue: "₹20 Crore annually",
      teamSize: "25 core + 500 delivery partners"
    },
    imageUrl: "https://images.unsplash.com/photo-1566576721346-d4a3b4eaeb55",
    location: "Guwahati, Assam",
    founder: "Ravi Gogoi",
    createdAt: new Date()
  },
  {
    id: uuidv4(),
    title: "Clean Energy Venture: Solar Solutions for Rural Bihar",
    description: "An engineering graduate created an affordable solar power solution for rural areas, now powering 50,000 homes across Bihar and Jharkhand.",
    industry: "Energy & Environment",
    businessStage: "Seed",
    fullStory: "Aditya Singh from Patna noticed erratic power supply in villages forcing people to use expensive diesel generators. He designed an affordable solar power pack specifically for rural needs (lighting, phone charging, fan). Key innovation was the pay-as-you-go model using mobile payments. Key strategies: 1) Affordable installment plans using digital payments, 2) Local entrepreneurs as sales and service agents, 3) Government subsidy schemes integration, 4) Product design for rural use cases (not urban mindset), 5) After-sales service network in every district. The business is now expanding to other states.",
    industry: "Energy & Environment",
    businessStage: "Seed",
    strategies: [
      "Pay-as-you-go model reduces upfront cost barrier",
      "Design products for actual needs (not assumed needs)",
      "Leverage government subsidies and schemes",
      "Build local distribution and service network",
      "Mobile payment integration for easy transactions"
    ],
    metrics: {
      initialInvestment: "₹15 Lakhs (Incubator grant + personal)",
      timeToBreakeven: "20 months",
      currentRevenue: "₹10 Crore annually",
      teamSize: "35 employees + 200 agents"
    },
    imageUrl: "https://images.unsplash.com/photo-1509391366360-2e959784a276",
    location: "Patna, Bihar",
    founder: "Aditya Singh",
    createdAt: new Date()
  },
  {
    id: uuidv4(),
    title: "Manufacturing Marvel: Auto Components from Ludhiana to Global Markets",
    description: "A small auto parts workshop in Ludhiana transformed into an OEM supplier for international automobile brands with ₹80 Crore turnover.",
    industry: "Manufacturing",
    businessStage: "Scale-up",
    fullStory: "Harpreet Singh inherited a small auto parts workshop from his father. Instead of just trading, he invested in precision machines and quality certifications. He cold-emailed 100 international companies with samples. One responded. Key strategies: 1) Investing heavily in quality certifications (ISO, TS), 2) Hiring skilled workforce through government ITI partnerships, 3) Visiting international trade fairs (with government support), 4) Accepting smaller orders initially to prove reliability, 5) Continuous technology upgradation. Today, 70% revenue comes from exports to Europe and USA.",
    industry: "Manufacturing",
    businessStage: "Scale-up",
    strategies: [
      "Invest in quality certifications early - door opener for big clients",
      "Participate in international trade fairs (government subsidizes)",
      "Start with smaller orders to prove capability",
      "Partner with government ITIs for skilled workforce",
      "Continuous technology upgradation to match global standards"
    ],
    metrics: {
      initialInvestment: "₹20 Lakhs",
      timeToBreakeven: "30 months",
      currentRevenue: "₹80 Crore annually",
      teamSize: "150 employees"
    },
    imageUrl: "https://images.unsplash.com/photo-1581094271901-8022df4466f9",
    location: "Ludhiana, Punjab",
    founder: "Harpreet Singh",
    createdAt: new Date()
  }
];

export async function POST(request) {
  const { pathname } = new URL(request.url);
  const path = pathname.replace('/api/', '');

  try {
    const client = await connectToDatabase();
    const db = client.db('startup_mentor_db');

    // Auth Routes
    if (path === 'auth/signup') {
      const { email, password, name, businessStage, industry } = await request.json();
      
      const usersCollection = db.collection('users');
      const existingUser = await usersCollection.findOne({ email });
      
      if (existingUser) {
        return NextResponse.json({ error: 'Email already exists' }, { status: 400 });
      }
      
      const hashedPassword = await bcrypt.hash(password, 10);
      const userId = uuidv4();
      
      await usersCollection.insertOne({
        id: userId,
        email,
        password: hashedPassword,
        name,
        businessStage,
        industry,
        createdAt: new Date()
      });
      
      const token = jwt.sign({ userId, email }, JWT_SECRET, { expiresIn: '30d' });
      
      return NextResponse.json({
        token,
        user: { id: userId, email, name, businessStage, industry }
      });
    }

    if (path === 'auth/login') {
      const { email, password } = await request.json();
      
      const usersCollection = db.collection('users');
      const user = await usersCollection.findOne({ email });
      
      if (!user) {
        return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
      }
      
      const isValid = await bcrypt.compare(password, user.password);
      
      if (!isValid) {
        return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
      }
      
      const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, { expiresIn: '30d' });
      
      return NextResponse.json({
        token,
        user: { 
          id: user.id, 
          email: user.email, 
          name: user.name, 
          businessStage: user.businessStage, 
          industry: user.industry 
        }
      });
    }

    if (path === 'auth/me') {
      const decoded = verifyToken(request);
      
      if (!decoded) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
      
      const usersCollection = db.collection('users');
      const user = await usersCollection.findOne({ id: decoded.userId });
      
      if (!user) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
      }
      
      return NextResponse.json({
        user: { 
          id: user.id, 
          email: user.email, 
          name: user.name, 
          businessStage: user.businessStage, 
          industry: user.industry 
        }
      });
    }

    // Consultation Routes
    if (path === 'consultations') {
      const decoded = verifyToken(request);
      
      if (!decoded) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }

      const { name, email, businessStage, industry, message } = await request.json();
      
      const consultationsCollection = db.collection('consultations');
      const consultationId = uuidv4();
      
      await consultationsCollection.insertOne({
        id: consultationId,
        userId: decoded.userId,
        name,
        email,
        businessStage,
        industry,
        message,
        status: 'pending',
        createdAt: new Date()
      });
      
      return NextResponse.json({
        message: 'Consultation request submitted successfully',
        consultationId
      });
    }

    // Initialize case studies
    if (path === 'init-case-studies') {
      const caseStudiesCollection = db.collection('case_studies');
      const count = await caseStudiesCollection.countDocuments();
      
      if (count === 0) {
        await caseStudiesCollection.insertMany(sampleCaseStudies);
        return NextResponse.json({ message: 'Case studies initialized', count: sampleCaseStudies.length });
      }
      
      return NextResponse.json({ message: 'Case studies already exist', count });
    }

    return NextResponse.json({ error: 'Route not found' }, { status: 404 });

  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET(request) {
  const { pathname, searchParams } = new URL(request.url);
  const path = pathname.replace('/api/', '');

  try {
    const client = await connectToDatabase();
    const db = client.db('startup_mentor_db');

    // Case Studies Routes
    if (path === 'case-studies') {
      const industry = searchParams.get('industry');
      const businessStage = searchParams.get('businessStage');
      
      const caseStudiesCollection = db.collection('case_studies');
      
      // Build filter
      const filter = {};
      if (industry && industry !== 'All') filter.industry = industry;
      if (businessStage && businessStage !== 'All') filter.businessStage = businessStage;
      
      const caseStudies = await caseStudiesCollection.find(filter).toArray();
      
      return NextResponse.json({ caseStudies });
    }

    if (path.startsWith('case-studies/')) {
      const id = path.split('/')[1];
      const caseStudiesCollection = db.collection('case_studies');
      const caseStudy = await caseStudiesCollection.findOne({ id });
      
      if (!caseStudy) {
        return NextResponse.json({ error: 'Case study not found' }, { status: 404 });
      }
      
      return NextResponse.json({ caseStudy });
    }

    // Auth Me Route
    if (path === 'auth/me') {
      const decoded = verifyToken(request);
      
      if (!decoded) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
      
      const usersCollection = db.collection('users');
      const user = await usersCollection.findOne({ id: decoded.userId });
      
      if (!user) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
      }
      
      return NextResponse.json({
        user: { 
          id: user.id, 
          email: user.email, 
          name: user.name, 
          businessStage: user.businessStage, 
          industry: user.industry 
        }
      });
    }

    // User consultations
    if (path === 'consultations') {
      const decoded = verifyToken(request);
      
      if (!decoded) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
      
      const consultationsCollection = db.collection('consultations');
      const consultations = await consultationsCollection
        .find({ userId: decoded.userId })
        .sort({ createdAt: -1 })
        .toArray();
      
      return NextResponse.json({ consultations });
    }

    return NextResponse.json({ error: 'Route not found' }, { status: 404 });

  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(request) {
  const { pathname } = new URL(request.url);
  const path = pathname.replace('/api/', '');

  try {
    const decoded = verifyToken(request);
    
    if (!decoded) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const client = await connectToDatabase();
    const db = client.db('startup_mentor_db');

    if (path === 'user/profile') {
      const { name, businessStage, industry } = await request.json();
      
      const usersCollection = db.collection('users');
      await usersCollection.updateOne(
        { id: decoded.userId },
        { $set: { name, businessStage, industry } }
      );
      
      const updatedUser = await usersCollection.findOne({ id: decoded.userId });
      
      return NextResponse.json({
        user: { 
          id: updatedUser.id, 
          email: updatedUser.email, 
          name: updatedUser.name, 
          businessStage: updatedUser.businessStage, 
          industry: updatedUser.industry 
        }
      });
    }

    return NextResponse.json({ error: 'Route not found' }, { status: 404 });

  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}