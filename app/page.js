'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Rocket, 
  BookOpen, 
  Users, 
  TrendingUp, 
  Award, 
  MapPin, 
  Filter,
  Search,
  Mail,
  Phone,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Target,
  Lightbulb,
  BarChart,
  User,
  LogOut,
  Menu,
  X
} from 'lucide-react';

const industries = [
  'All',
  'Agriculture',
  'Fashion & Textiles',
  'Education & EdTech',
  'Healthcare & HealthTech',
  'Food & Beverage',
  'Logistics & Transportation',
  'Energy & Environment',
  'Manufacturing'
];

const businessStages = [
  'All',
  'Seed',
  'Growth',
  'Scale-up'
];

const pricingPlans = [
  {
    name: 'Explorer',
    price: 'Free',
    description: 'Perfect for getting started',
    features: [
      'Access to all case studies',
      'Filter by industry & stage',
      'Basic strategies & insights',
      'Community forum access',
      'Monthly newsletter'
    ],
    cta: 'Get Started',
    popular: false
  },
  {
    name: 'Builder',
    price: '₹2,999/month',
    description: 'For serious founders',
    features: [
      'Everything in Explorer',
      'Detailed implementation guides',
      'Video case study analysis',
      'Quarterly group mentorship calls',
      '1 expert consultation/month',
      'Private community access',
      'Resource templates & tools'
    ],
    cta: 'Start Building',
    popular: true
  },
  {
    name: 'Scale',
    price: '₹9,999/month',
    description: 'For scaling businesses',
    features: [
      'Everything in Builder',
      '4 expert consultations/month',
      'Personalized growth roadmap',
      'Direct mentor WhatsApp access',
      'Investor introduction support',
      'Legal & compliance guidance',
      'Exclusive networking events'
    ],
    cta: 'Scale Now',
    popular: false
  }
];

export default function StartupMentorApp() {
  const [currentPage, setCurrentPage] = useState('home');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [showAuthDialog, setShowAuthDialog] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // Auth form states
  const [authForm, setAuthForm] = useState({
    email: '',
    password: '',
    name: '',
    businessStage: '',
    industry: ''
  });
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  
  // Case studies states
  const [caseStudies, setCaseStudies] = useState([]);
  const [filteredCaseStudies, setFilteredCaseStudies] = useState([]);
  const [selectedIndustry, setSelectedIndustry] = useState('All');
  const [selectedStage, setSelectedStage] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCaseStudy, setSelectedCaseStudy] = useState(null);
  const [loadingCaseStudies, setLoadingCaseStudies] = useState(false);
  
  // Consultation states
  const [consultationForm, setConsultationForm] = useState({
    name: '',
    email: '',
    businessStage: '',
    industry: '',
    message: ''
  });
  const [consultationSuccess, setConsultationSuccess] = useState(false);
  const [consultationLoading, setConsultationLoading] = useState(false);
  
  // User consultations
  const [userConsultations, setUserConsultations] = useState([]);

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('token');
    if (token) {
      verifyToken(token);
    }
    
    // Initialize case studies
    initializeCaseStudies();
  }, []);

  useEffect(() => {
    // Filter case studies
    let filtered = caseStudies;
    
    if (selectedIndustry !== 'All') {
      filtered = filtered.filter(cs => cs.industry === selectedIndustry);
    }
    
    if (selectedStage !== 'All') {
      filtered = filtered.filter(cs => cs.businessStage === selectedStage);
    }
    
    if (searchQuery) {
      filtered = filtered.filter(cs => 
        cs.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cs.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    setFilteredCaseStudies(filtered);
  }, [selectedIndustry, selectedStage, searchQuery, caseStudies]);

  const verifyToken = async (token) => {
    try {
      const response = await fetch('/api/auth/me', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
        setIsAuthenticated(true);
      } else {
        localStorage.removeItem('token');
      }
    } catch (error) {
      console.error('Token verification failed:', error);
      localStorage.removeItem('token');
    }
  };

  const initializeCaseStudies = async () => {
    try {
      // Initialize sample data
      await fetch('/api/init-case-studies', { method: 'POST' });
      
      // Fetch case studies
      await fetchCaseStudies();
    } catch (error) {
      console.error('Failed to initialize case studies:', error);
    }
  };

  const fetchCaseStudies = async () => {
    setLoadingCaseStudies(true);
    try {
      const response = await fetch('/api/case-studies');
      const data = await response.json();
      setCaseStudies(data.caseStudies || []);
      setFilteredCaseStudies(data.caseStudies || []);
    } catch (error) {
      console.error('Failed to fetch case studies:', error);
    } finally {
      setLoadingCaseStudies(false);
    }
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    
    try {
      const endpoint = authMode === 'login' ? '/api/auth/login' : '/api/auth/signup';
      const body = authMode === 'login' 
        ? { email: authForm.email, password: authForm.password }
        : authForm;
      
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        setAuthError(data.error || 'Authentication failed');
        setAuthLoading(false);
        return;
      }
      
      localStorage.setItem('token', data.token);
      setUser(data.user);
      setIsAuthenticated(true);
      setShowAuthDialog(false);
      setAuthForm({
        email: '',
        password: '',
        name: '',
        businessStage: '',
        industry: ''
      });
    } catch (error) {
      setAuthError('An error occurred. Please try again.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setIsAuthenticated(false);
    setCurrentPage('home');
  };

  const handleConsultationSubmit = async (e) => {
    e.preventDefault();
    
    if (!isAuthenticated) {
      setShowAuthDialog(true);
      return;
    }
    
    setConsultationLoading(true);
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/consultations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(consultationForm)
      });
      
      if (response.ok) {
        setConsultationSuccess(true);
        setConsultationForm({
          name: '',
          email: '',
          businessStage: '',
          industry: '',
          message: ''
        });
        setTimeout(() => setConsultationSuccess(false), 5000);
      }
    } catch (error) {
      console.error('Failed to submit consultation:', error);
    } finally {
      setConsultationLoading(false);
    }
  };

  const fetchUserConsultations = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/consultations', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setUserConsultations(data.consultations || []);
      }
    } catch (error) {
      console.error('Failed to fetch consultations:', error);
    }
  };

  useEffect(() => {
    if (currentPage === 'profile' && isAuthenticated) {
      fetchUserConsultations();
    }
  }, [currentPage, isAuthenticated]);

  // Navigation Component
  const Navigation = () => (
    <nav className="bg-white border-b sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-2 cursor-pointer" onClick={() => setCurrentPage('home')}>
            <Rocket className="h-8 w-8 text-blue-600" />
            <span className="text-xl font-bold text-gray-900">StartupSaathi</span>
          </div>
          
          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-6">
            <button onClick={() => setCurrentPage('home')} className={`${currentPage === 'home' ? 'text-blue-600' : 'text-gray-700'} hover:text-blue-600 transition`}>Home</button>
            <button onClick={() => setCurrentPage('about')} className={`${currentPage === 'about' ? 'text-blue-600' : 'text-gray-700'} hover:text-blue-600 transition`}>About</button>
            <button onClick={() => setCurrentPage('case-studies')} className={`${currentPage === 'case-studies' ? 'text-blue-600' : 'text-gray-700'} hover:text-blue-600 transition`}>Case Studies</button>
            <button onClick={() => setCurrentPage('pricing')} className={`${currentPage === 'pricing' ? 'text-blue-600' : 'text-gray-700'} hover:text-blue-600 transition`}>Pricing</button>
            
            {isAuthenticated ? (
              <>
                <button onClick={() => setCurrentPage('profile')} className={`${currentPage === 'profile' ? 'text-blue-600' : 'text-gray-700'} hover:text-blue-600 transition flex items-center space-x-1`}>
                  <User className="h-4 w-4" />
                  <span>{user?.name}</span>
                </button>
                <Button variant="outline" size="sm" onClick={handleLogout}>
                  <LogOut className="h-4 w-4 mr-2" />
                  Logout
                </Button>
              </>
            ) : (
              <Button onClick={() => setShowAuthDialog(true)}>Get Started</Button>
            )}
          </div>
          
          {/* Mobile Menu Button */}
          <button className="md:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
        
        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden pb-4 space-y-2">
            <button onClick={() => { setCurrentPage('home'); setMobileMenuOpen(false); }} className="block w-full text-left py-2 text-gray-700 hover:text-blue-600">Home</button>
            <button onClick={() => { setCurrentPage('about'); setMobileMenuOpen(false); }} className="block w-full text-left py-2 text-gray-700 hover:text-blue-600">About</button>
            <button onClick={() => { setCurrentPage('case-studies'); setMobileMenuOpen(false); }} className="block w-full text-left py-2 text-gray-700 hover:text-blue-600">Case Studies</button>
            <button onClick={() => { setCurrentPage('pricing'); setMobileMenuOpen(false); }} className="block w-full text-left py-2 text-gray-700 hover:text-blue-600">Pricing</button>
            {isAuthenticated ? (
              <>
                <button onClick={() => { setCurrentPage('profile'); setMobileMenuOpen(false); }} className="block w-full text-left py-2 text-gray-700 hover:text-blue-600">Profile</button>
                <Button variant="outline" size="sm" onClick={handleLogout} className="w-full">Logout</Button>
              </>
            ) : (
              <Button onClick={() => { setShowAuthDialog(true); setMobileMenuOpen(false); }} className="w-full">Get Started</Button>
            )}
          </div>
        )}
      </div>
    </nav>
  );

  // Home Page
  const HomePage = () => (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-50 via-white to-purple-50 py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <Badge className="mb-4" variant="secondary">
              <Sparkles className="h-3 w-3 mr-1" />
              Empowering Small Town Founders
            </Badge>
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
              Learn from Real Startup Stories
              <span className="text-blue-600"> from Small Towns</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Discover proven strategies, connect with mentors, and build your dream business. 
              Real case studies from founders who started just like you.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" onClick={() => setCurrentPage('case-studies')} className="text-lg px-8">
                Explore Case Studies
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button size="lg" variant="outline" onClick={() => setCurrentPage('about')} className="text-lg px-8">
                Learn More
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Why StartupSaathi?</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Everything you need to transform your startup idea into reality
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="border-2 hover:border-blue-200 transition">
              <CardHeader>
                <BookOpen className="h-12 w-12 text-blue-600 mb-4" />
                <CardTitle>Real Case Studies</CardTitle>
                <CardDescription>
                  Learn from 100+ documented success stories of founders from tier 2 and tier 3 cities who built thriving businesses.
                </CardDescription>
              </CardHeader>
            </Card>
            
            <Card className="border-2 hover:border-blue-200 transition">
              <CardHeader>
                <Lightbulb className="h-12 w-12 text-blue-600 mb-4" />
                <CardTitle>Actionable Strategies</CardTitle>
                <CardDescription>
                  Get step-by-step strategies that worked in real scenarios. Filter by your industry and business stage.
                </CardDescription>
              </CardHeader>
            </Card>
            
            <Card className="border-2 hover:border-blue-200 transition">
              <CardHeader>
                <Users className="h-12 w-12 text-blue-600 mb-4" />
                <CardTitle>Expert Mentorship</CardTitle>
                <CardDescription>
                  Connect with experienced mentors who understand the challenges of building a business from small towns.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-blue-600 text-white">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-5xl font-bold mb-2">150+</div>
              <div className="text-blue-100">Success Stories</div>
            </div>
            <div>
              <div className="text-5xl font-bold mb-2">₹500Cr+</div>
              <div className="text-blue-100">Combined Valuation</div>
            </div>
            <div>
              <div className="text-5xl font-bold mb-2">50+</div>
              <div className="text-blue-100">Expert Mentors</div>
            </div>
            <div>
              <div className="text-5xl font-bold mb-2">5000+</div>
              <div className="text-blue-100">Aspiring Founders</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-purple-50 to-blue-50">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-4xl font-bold text-gray-900 mb-6">Ready to Start Your Journey?</h2>
            <p className="text-xl text-gray-600 mb-8">
              Join thousands of founders from small towns who are building successful businesses.
            </p>
            <Button size="lg" onClick={() => setShowAuthDialog(true)} className="text-lg px-8">
              Get Started Free
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </div>
        </div>
      </section>
    </div>
  );

  // About Page
  const AboutPage = () => (
    <div className="py-20">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">About StartupSaathi</h1>
          <p className="text-xl text-gray-600">
            Your trusted companion in the startup journey from small town to big success
          </p>
        </div>

        <div className="space-y-12">
          <Card>
            <CardHeader>
              <Target className="h-12 w-12 text-blue-600 mb-4" />
              <CardTitle className="text-2xl">Our Mission</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 leading-relaxed">
                We believe that your location shouldn't limit your ambition. StartupSaathi was founded to democratize 
                access to startup knowledge and mentorship for founders from tier 2, tier 3, and rural areas of India. 
                We document real success stories and make them accessible to aspiring entrepreneurs who face similar 
                challenges.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Award className="h-12 w-12 text-blue-600 mb-4" />
              <CardTitle className="text-2xl">What We Do</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <CheckCircle2 className="h-6 w-6 text-green-600 flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="font-semibold text-gray-900">Document Real Stories</h3>
                    <p className="text-gray-600">We interview successful founders from small towns and document their journey, challenges, and strategies.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle2 className="h-6 w-6 text-green-600 flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="font-semibold text-gray-900">Provide Actionable Insights</h3>
                    <p className="text-gray-600">Every case study includes specific strategies, metrics, and lessons that you can apply to your business.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle2 className="h-6 w-6 text-green-600 flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="font-semibold text-gray-900">Connect with Mentors</h3>
                    <p className="text-gray-600">We facilitate connections between aspiring founders and experienced mentors who have walked the same path.</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Users className="h-12 w-12 text-blue-600 mb-4" />
              <CardTitle className="text-2xl">Our Team</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 leading-relaxed">
                Our team consists of entrepreneurs, researchers, and storytellers passionate about making startup 
                success accessible to everyone. We've all experienced the challenges of building businesses outside 
                major metro cities and want to make it easier for the next generation.
              </p>
            </CardContent>
          </Card>

          <div className="text-center pt-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-6">Ready to be part of our community?</h2>
            <Button size="lg" onClick={() => setShowAuthDialog(true)}>
              Join StartupSaathi Today
            </Button>
          </div>
        </div>
      </div>
    </div>
  );

  // Case Studies Page
  const CaseStudiesPage = () => (
    <div className="py-10">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Success Stories</h1>
          <p className="text-xl text-gray-600">Learn from founders who built successful businesses from small towns</p>
        </div>

        {/* Filters */}
        <Card className="mb-8">
          <CardContent className="pt-6">
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <Label className="mb-2 flex items-center">
                  <Filter className="h-4 w-4 mr-2" />
                  Industry
                </Label>
                <Select value={selectedIndustry} onValueChange={setSelectedIndustry}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {industries.map(industry => (
                      <SelectItem key={industry} value={industry}>{industry}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label className="mb-2 flex items-center">
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Business Stage
                </Label>
                <Select value={selectedStage} onValueChange={setSelectedStage}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {businessStages.map(stage => (
                      <SelectItem key={stage} value={stage}>{stage}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label className="mb-2 flex items-center">
                  <Search className="h-4 w-4 mr-2" />
                  Search
                </Label>
                <Input 
                  placeholder="Search case studies..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Case Studies Grid */}
        {loadingCaseStudies ? (
          <div className="text-center py-20">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
            <p className="mt-4 text-gray-600">Loading case studies...</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCaseStudies.map((caseStudy) => (
              <Card key={caseStudy.id} className="hover:shadow-lg transition cursor-pointer" onClick={() => setSelectedCaseStudy(caseStudy)}>
                <img 
                  src={caseStudy.imageUrl} 
                  alt={caseStudy.title}
                  className="w-full h-48 object-cover rounded-t-lg"
                />
                <CardHeader>
                  <div className="flex gap-2 mb-2">
                    <Badge variant="secondary">{caseStudy.industry}</Badge>
                    <Badge variant="outline">{caseStudy.businessStage}</Badge>
                  </div>
                  <CardTitle className="text-lg leading-tight">{caseStudy.title}</CardTitle>
                  <CardDescription className="line-clamp-3">{caseStudy.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center text-sm text-gray-500">
                    <MapPin className="h-4 w-4 mr-1" />
                    {caseStudy.location}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {filteredCaseStudies.length === 0 && !loadingCaseStudies && (
          <div className="text-center py-20">
            <p className="text-gray-600 text-lg">No case studies found. Try adjusting your filters.</p>
          </div>
        )}
      </div>

      {/* Case Study Detail Dialog */}
      {selectedCaseStudy && (
        <Dialog open={!!selectedCaseStudy} onOpenChange={() => setSelectedCaseStudy(null)}>
          <DialogContent className="max-w-4xl max-h-[90vh]">
            <DialogHeader>
              <DialogTitle className="text-2xl">{selectedCaseStudy.title}</DialogTitle>
              <DialogDescription>
                <div className="flex gap-2 mt-2">
                  <Badge>{selectedCaseStudy.industry}</Badge>
                  <Badge variant="outline">{selectedCaseStudy.businessStage}</Badge>
                </div>
              </DialogDescription>
            </DialogHeader>
            
            <ScrollArea className="max-h-[70vh] pr-4">
              <div className="space-y-6">
                <img 
                  src={selectedCaseStudy.imageUrl} 
                  alt={selectedCaseStudy.title}
                  className="w-full h-64 object-cover rounded-lg"
                />
                
                <div>
                  <h3 className="font-semibold text-lg mb-2">Story</h3>
                  <p className="text-gray-600 leading-relaxed">{selectedCaseStudy.fullStory}</p>
                </div>
                
                <Separator />
                
                <div>
                  <h3 className="font-semibold text-lg mb-3 flex items-center">
                    <Lightbulb className="h-5 w-5 mr-2 text-yellow-500" />
                    Key Strategies
                  </h3>
                  <ul className="space-y-2">
                    {selectedCaseStudy.strategies.map((strategy, index) => (
                      <li key={index} className="flex items-start space-x-2">
                        <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <span className="text-gray-700">{strategy}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                
                <Separator />
                
                <div>
                  <h3 className="font-semibold text-lg mb-3 flex items-center">
                    <BarChart className="h-5 w-5 mr-2 text-blue-600" />
                    Metrics
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <div className="text-sm text-gray-600 mb-1">Initial Investment</div>
                      <div className="font-semibold text-gray-900">{selectedCaseStudy.metrics.initialInvestment}</div>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg">
                      <div className="text-sm text-gray-600 mb-1">Time to Breakeven</div>
                      <div className="font-semibold text-gray-900">{selectedCaseStudy.metrics.timeToBreakeven}</div>
                    </div>
                    <div className="bg-purple-50 p-4 rounded-lg">
                      <div className="text-sm text-gray-600 mb-1">Current Revenue</div>
                      <div className="font-semibold text-gray-900">{selectedCaseStudy.metrics.currentRevenue}</div>
                    </div>
                    <div className="bg-orange-50 p-4 rounded-lg">
                      <div className="text-sm text-gray-600 mb-1">Team Size</div>
                      <div className="font-semibold text-gray-900">{selectedCaseStudy.metrics.teamSize}</div>
                    </div>
                  </div>
                </div>
                
                <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 rounded-lg">
                  <h3 className="font-semibold text-lg mb-3">Want personalized guidance for your startup?</h3>
                  <Button onClick={() => { setSelectedCaseStudy(null); setCurrentPage('profile'); }}>
                    Request Expert Consultation
                  </Button>
                </div>
              </div>
            </ScrollArea>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );

  // Pricing Page
  const PricingPage = () => (
    <div className="py-20">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">Simple, Transparent Pricing</h1>
          <p className="text-xl text-gray-600">Choose the plan that fits your startup journey</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {pricingPlans.map((plan) => (
            <Card key={plan.name} className={`${plan.popular ? 'border-blue-600 border-2 shadow-lg scale-105' : 'border'}`}>
              {plan.popular && (
                <div className="bg-blue-600 text-white text-center py-2 text-sm font-semibold rounded-t-lg">
                  Most Popular
                </div>
              )}
              <CardHeader>
                <CardTitle className="text-2xl">{plan.name}</CardTitle>
                <CardDescription>{plan.description}</CardDescription>
                <div className="mt-4">
                  <span className="text-4xl font-bold text-gray-900">{plan.price}</span>
                </div>
              </CardHeader>
              <CardContent>
                <Button className="w-full mb-6" variant={plan.popular ? 'default' : 'outline'}>
                  {plan.cta}
                </Button>
                <ul className="space-y-3">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-start space-x-2">
                      <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-sm text-gray-600">{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-16 max-w-3xl mx-auto">
          <Card className="bg-gradient-to-r from-blue-50 to-purple-50">
            <CardHeader>
              <CardTitle className="text-2xl">Not sure which plan is right for you?</CardTitle>
              <CardDescription className="text-base">
                Book a free consultation with our team to discuss your needs
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button size="lg" onClick={() => setCurrentPage('profile')}>
                Schedule Free Consultation
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );

  // Profile/User Dashboard Page
  const ProfilePage = () => (
    <div className="py-10">
      <div className="container mx-auto px-4 max-w-4xl">
        {!isAuthenticated ? (
          <div className="text-center py-20">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Please log in to access your profile</h2>
            <Button size="lg" onClick={() => setShowAuthDialog(true)}>
              Log In / Sign Up
            </Button>
          </div>
        ) : (
          <div className="space-y-8">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">Welcome, {user?.name}!</h1>
              <p className="text-gray-600">Manage your profile and consultation requests</p>
            </div>

            <Tabs defaultValue="profile" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="profile">Profile Details</TabsTrigger>
                <TabsTrigger value="consultation">Request Consultation</TabsTrigger>
              </TabsList>
              
              <TabsContent value="profile">
                <Card>
                  <CardHeader>
                    <CardTitle>Your Profile</CardTitle>
                    <CardDescription>Your account information</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label className="text-sm text-gray-600">Name</Label>
                      <p className="font-semibold">{user?.name}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-gray-600">Email</Label>
                      <p className="font-semibold">{user?.email}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-gray-600">Business Stage</Label>
                      <p className="font-semibold">{user?.businessStage || 'Not specified'}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-gray-600">Industry</Label>
                      <p className="font-semibold">{user?.industry || 'Not specified'}</p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="mt-6">
                  <CardHeader>
                    <CardTitle>Your Consultation Requests</CardTitle>
                    <CardDescription>Track your consultation requests</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {userConsultations.length === 0 ? (
                      <p className="text-gray-500 text-center py-8">No consultation requests yet</p>
                    ) : (
                      <div className="space-y-4">
                        {userConsultations.map((consultation) => (
                          <div key={consultation.id} className="border rounded-lg p-4">
                            <div className="flex justify-between items-start mb-2">
                              <div>
                                <Badge variant={consultation.status === 'pending' ? 'secondary' : 'default'}>
                                  {consultation.status}
                                </Badge>
                              </div>
                              <span className="text-sm text-gray-500">
                                {new Date(consultation.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                            <p className="text-sm text-gray-600 mt-2">{consultation.message}</p>
                            <div className="mt-2 text-sm text-gray-500">
                              <span className="font-semibold">{consultation.industry}</span> • {consultation.businessStage}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="consultation">
                <Card>
                  <CardHeader>
                    <CardTitle>Request Expert Consultation</CardTitle>
                    <CardDescription>
                      Fill out the form below and our mentors will get back to you within 48 hours
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {consultationSuccess && (
                      <Alert className="mb-6 bg-green-50 border-green-200">
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                        <AlertDescription className="text-green-800">
                          Your consultation request has been submitted successfully! We'll get back to you soon.
                        </AlertDescription>
                      </Alert>
                    )}
                    
                    <form onSubmit={handleConsultationSubmit} className="space-y-4">
                      <div>
                        <Label htmlFor="name">Full Name *</Label>
                        <Input
                          id="name"
                          value={consultationForm.name}
                          onChange={(e) => setConsultationForm({...consultationForm, name: e.target.value})}
                          required
                        />
                      </div>
                      
                      <div>
                        <Label htmlFor="email">Email *</Label>
                        <Input
                          id="email"
                          type="email"
                          value={consultationForm.email}
                          onChange={(e) => setConsultationForm({...consultationForm, email: e.target.value})}
                          required
                        />
                      </div>
                      
                      <div>
                        <Label htmlFor="businessStage">Business Stage *</Label>
                        <Select
                          value={consultationForm.businessStage}
                          onValueChange={(value) => setConsultationForm({...consultationForm, businessStage: value})}
                          required
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select stage" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Idea">Idea Stage</SelectItem>
                            <SelectItem value="Seed">Seed Stage</SelectItem>
                            <SelectItem value="Growth">Growth Stage</SelectItem>
                            <SelectItem value="Scale-up">Scale-up</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div>
                        <Label htmlFor="industry">Industry *</Label>
                        <Select
                          value={consultationForm.industry}
                          onValueChange={(value) => setConsultationForm({...consultationForm, industry: value})}
                          required
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select industry" />
                          </SelectTrigger>
                          <SelectContent>
                            {industries.filter(i => i !== 'All').map(industry => (
                              <SelectItem key={industry} value={industry}>{industry}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div>
                        <Label htmlFor="message">Message *</Label>
                        <Textarea
                          id="message"
                          rows={5}
                          placeholder="Tell us about your business and what you need help with..."
                          value={consultationForm.message}
                          onChange={(e) => setConsultationForm({...consultationForm, message: e.target.value})}
                          required
                        />
                      </div>
                      
                      <Button type="submit" size="lg" disabled={consultationLoading} className="w-full">
                        {consultationLoading ? 'Submitting...' : 'Submit Request'}
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        )}
      </div>
    </div>
  );

  // Auth Dialog
  const AuthDialog = () => (
    <Dialog open={showAuthDialog} onOpenChange={setShowAuthDialog}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{authMode === 'login' ? 'Welcome Back' : 'Create Account'}</DialogTitle>
          <DialogDescription>
            {authMode === 'login' ? 'Log in to access your account' : 'Sign up to get started'}
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleAuth} className="space-y-4">
          {authError && (
            <Alert variant="destructive">
              <AlertDescription>{authError}</AlertDescription>
            </Alert>
          )}
          
          {authMode === 'signup' && (
            <div>
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                value={authForm.name}
                onChange={(e) => setAuthForm({...authForm, name: e.target.value})}
                required
              />
            </div>
          )}
          
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={authForm.email}
              onChange={(e) => setAuthForm({...authForm, email: e.target.value})}
              required
            />
          </div>
          
          <div>
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              value={authForm.password}
              onChange={(e) => setAuthForm({...authForm, password: e.target.value})}
              required
            />
          </div>
          
          {authMode === 'signup' && (
            <>
              <div>
                <Label htmlFor="businessStage">Business Stage</Label>
                <Select
                  value={authForm.businessStage}
                  onValueChange={(value) => setAuthForm({...authForm, businessStage: value})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select stage" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Idea">Idea Stage</SelectItem>
                    <SelectItem value="Seed">Seed Stage</SelectItem>
                    <SelectItem value="Growth">Growth Stage</SelectItem>
                    <SelectItem value="Scale-up">Scale-up</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="industry">Industry</Label>
                <Select
                  value={authForm.industry}
                  onValueChange={(value) => setAuthForm({...authForm, industry: value})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select industry" />
                  </SelectTrigger>
                  <SelectContent>
                    {industries.filter(i => i !== 'All').map(industry => (
                      <SelectItem key={industry} value={industry}>{industry}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </>
          )}
          
          <Button type="submit" className="w-full" disabled={authLoading}>
            {authLoading ? 'Please wait...' : (authMode === 'login' ? 'Log In' : 'Sign Up')}
          </Button>
          
          <div className="text-center">
            <button
              type="button"
              onClick={() => {
                setAuthMode(authMode === 'login' ? 'signup' : 'login');
                setAuthError('');
              }}
              className="text-sm text-blue-600 hover:underline"
            >
              {authMode === 'login' ? "Don't have an account? Sign up" : 'Already have an account? Log in'}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      {currentPage === 'home' && <HomePage />}
      {currentPage === 'about' && <AboutPage />}
      {currentPage === 'case-studies' && <CaseStudiesPage />}
      {currentPage === 'pricing' && <PricingPage />}
      {currentPage === 'profile' && <ProfilePage />}
      
      <AuthDialog />
      
      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 mt-20">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <Rocket className="h-6 w-6" />
                <span className="text-xl font-bold">StartupSaathi</span>
              </div>
              <p className="text-gray-400 text-sm">
                Empowering small town founders to build successful businesses.
              </p>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Platform</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white">Case Studies</a></li>
                <li><a href="#" className="hover:text-white">Pricing</a></li>
                <li><a href="#" className="hover:text-white">Mentors</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Resources</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white">Blog</a></li>
                <li><a href="#" className="hover:text-white">Guides</a></li>
                <li><a href="#" className="hover:text-white">Community</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Contact</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li className="flex items-center space-x-2">
                  <Mail className="h-4 w-4" />
                  <span>hello@startupsaathi.com</span>
                </li>
                <li className="flex items-center space-x-2">
                  <Phone className="h-4 w-4" />
                  <span>+91 98765 43210</span>
                </li>
              </ul>
            </div>
          </div>
          
          <Separator className="my-8 bg-gray-800" />
          
          <div className="text-center text-sm text-gray-400">
            <p>&copy; 2024 StartupSaathi. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}