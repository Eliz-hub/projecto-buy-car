

import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import SearchResultsPage from './pages/SearchResultsPage';
import VehicleDetailPage from './pages/VehicleDetailPage';
import SellCarPage from './pages/SellCarPage';
import RegisterPage from './pages/RegisterPage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ComparisonPage from './pages/ComparisonPage';
import SellerProfilePage from './pages/SellerProfilePage';
import AdminDashboardPage from './pages/AdminDashboardPage'; // Import Admin Dashboard
import ComparisonBar from './components/ComparisonBar';

import { type Vehicle, type User, type Seller, VehicleStatus, SellerType } from './types';
import { conversations as mockConversations, vehicles as mockVehicles, users as mockUsers, sellers as mockSellers } from './data/mockData';

type Page = 'home' | 'search' | 'detail' | 'sell' | 'register' | 'login' | 'dashboard' | 'comparison' | 'sellerProfile' | 'adminDashboard';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [sellers, setSellers] = useState<Seller[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [selectedSeller, setSelectedSeller] = useState<Seller | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [vehicleToEdit, setVehicleToEdit] = useState<Vehicle | null>(null);
  const [unreadMessageCount, setUnreadMessageCount] = useState(0);
  const [comparisonList, setComparisonList] = useState<Vehicle[]>([]);

  // Load initial data from mock files instead of API
  useEffect(() => {
    setLoading(true);
    // Simulate API loading time
    setTimeout(() => {
      setVehicles(mockVehicles);
      setUsers(mockUsers);
      setSellers(mockSellers);
      setLoading(false);
    }, 500);
  }, []);
  
  // Update unread messages count when user logs in
  useEffect(() => {
    if (currentUser) {
      const userConversations = mockConversations.filter(c => c.participantIds.includes(currentUser.id));
      const unreadCount = userConversations.filter(c => 
        c.messages.some(m => !m.isRead && m.senderId !== currentUser.id)
      ).length;
      setUnreadMessageCount(unreadCount);
    } else {
      setUnreadMessageCount(0);
    }
  }, [currentUser]);

  const navigate = (page: Page) => {
    if (currentPage === 'sell') {
      setVehicleToEdit(null);
    }
    setCurrentPage(page);
    window.scrollTo(0, 0);
  };

  const handleLogin = (user: User) => {
    const fullUser = users.find(u => u.id === user.id);
    if (fullUser) {
        setCurrentUser(fullUser);
        if (fullUser.isAdmin) {
          navigate('adminDashboard');
        } else {
          navigate('dashboard');
        }
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    navigate('home');
  };
  
  const handleRegister = (userData: Partial<User>) => {
    const newUser: User = {
        id: Date.now(),
        avatarUrl: 'https://picsum.photos/seed/newuser/100/100',
        location: 'A definir',
        verified: false,
        reviews: [],
        favorites: [],
        documents: [],
        verificationStatus: 'NotVerified',
        ...userData,
    } as User;
    setUsers(prev => [newUser, ...prev]);
    // Redirect to login after successful registration
    navigate('login');
  };

  const handleSelectVehicle = (vehicle: Vehicle) => {
    setSelectedVehicle(vehicle);
    navigate('detail');
  };
  
  const handleSelectSeller = (sellerId: number) => {
    const sellerData = sellers.find(s => s.id === sellerId);
    if (sellerData) {
        setSelectedSeller(sellerData);
        navigate('sellerProfile');
    }
  }

  const handleEditVehicle = (vehicle: Vehicle) => {
    setVehicleToEdit(vehicle);
    navigate('sell');
  };
  
  const handleSellFormSubmit = (vehicleData: Partial<Vehicle>) => {
      if (vehicleData.id) { // Editing existing vehicle
          setVehicles(prev => prev.map(v => v.id === vehicleData.id ? {...v, ...vehicleData} as Vehicle : v));
      } else { // Creating new vehicle
          const newVehicle: Vehicle = {
              id: Date.now(), // Use timestamp for unique ID in mock environment
              sellerId: currentUser!.id,
              images: ['https://picsum.photos/seed/newcar/800/600'],
              isFeatured: false,
              postedDate: new Date().toISOString(),
              status: VehicleStatus.Pending, // New vehicles require approval
              views: 0,
              contacts: 0,
              ...vehicleData
          } as Vehicle;
          setVehicles(prev => [newVehicle, ...prev]);
      }
      setVehicleToEdit(null);
      navigate('dashboard');
  };

  const handleDeleteVehicle = (vehicleId: number) => {
    setVehicles(prev => prev.filter(v => v.id !== vehicleId));
  };
  
  const handleUpdateVehicleStatus = (vehicleId: number, status: VehicleStatus) => {
    setVehicles(prev => prev.map(v => v.id === vehicleId ? {...v, status} : v));
  }
  
  const handlePromoteVehicle = (vehicleId: number) => {
    setVehicles(prev => prev.map(v => v.id === vehicleId ? { ...v, isFeatured: true } : v));
  };

  const handleToggleFavorite = (vehicle: Vehicle) => {
    if (!currentUser) {
      alert("Por favor, faça login para adicionar aos favoritos.");
      navigate('login');
      return;
    }
    
    const isFavorite = currentUser.favorites.includes(vehicle.id);
    const updatedFavorites = isFavorite
      ? currentUser.favorites.filter(id => id !== vehicle.id)
      : [...currentUser.favorites, vehicle.id];

    const updatedUser = { ...currentUser, favorites: updatedFavorites };
    setCurrentUser(updatedUser);
    setUsers(prev => prev.map(u => u.id === currentUser.id ? updatedUser : u));
  };

  const handleMessagesUpdate = () => {
     if (currentUser) {
      const userConversations = mockConversations.filter(c => c.participantIds.includes(currentUser.id));
      const unreadCount = userConversations.filter(c => 
        c.messages.some(m => !m.isRead && m.senderId !== currentUser.id)
      ).length;
      setUnreadMessageCount(unreadCount);
    }
  };

  const handleToggleCompare = (vehicle: Vehicle) => {
    setComparisonList(prev => 
      prev.find(v => v.id === vehicle.id) 
        ? prev.filter(v => v.id !== vehicle.id)
        : [...prev, vehicle]
    );
  };

  const handleClearCompare = () => {
    setComparisonList([]);
  };
  
  const handleUserDocumentSubmit = (userId: number, documentNames: string[]) => {
      // FIX: Use 'as const' to prevent TypeScript from widening the type of 'Pending' to 'string',
      // ensuring the created object matches the 'User' type for verificationStatus.
      const updatedUsers = users.map(u => u.id === userId ? {
        ...u,
        documents: documentNames,
        verificationStatus: 'Pending' as const,
      } : u);
      setUsers(updatedUsers);
      
      if (currentUser?.id === userId) {
          const updatedCurrentUser = updatedUsers.find(u => u.id === userId);
          if (updatedCurrentUser) setCurrentUser(updatedCurrentUser);
      }
  };

  // --- Admin Handlers ---
  const handleAdminDeleteUser = (userId: number) => {
      setUsers(prev => prev.filter(u => u.id !== userId));
      setVehicles(prev => prev.filter(v => v.sellerId !== userId));
  };
  const handleAdminVerifyUser = (userId: number, verified: boolean) => {
      setUsers(prev => prev.map(u => u.id === userId ? {...u, verified} : u));
  };
  const handleAdminDeleteVehicle = (vehicleId: number) => {
      setVehicles(prev => prev.filter(v => v.id !== vehicleId));
  };
   const handleAdminEditUser = (userId: number, updatedData: Partial<User>) => {
    setUsers(prevUsers => prevUsers.map(u => u.id === userId ? { ...u, ...updatedData } : u));
  };
  const handleAdminApproveVehicle = (vehicleId: number, isApproved: boolean) => {
    if (isApproved) {
        handleUpdateVehicleStatus(vehicleId, VehicleStatus.Active);
    } else {
        // Optionally handle rejection, e.g., by deleting it or setting a 'Rejected' status
        handleAdminDeleteVehicle(vehicleId);
    }
  };
  
  const handleAdminVerifyUserDocuments = (userId: number, isApproved: boolean) => {
    setUsers(prev => prev.map(u => u.id === userId ? {
        ...u, 
        verified: isApproved,
        verificationStatus: isApproved ? 'Verified' : 'NotVerified' 
    } : u));
  };

  const renderPage = () => {
    if (loading) return <div className="text-center py-20">A carregar...</div>;
    if (error) return <div className="text-center py-20 text-red-500">Erro: {error}</div>;

    const commonProps = {
        comparisonList,
        onToggleCompare: handleToggleCompare,
        onToggleFavorite: handleToggleFavorite,
        isFavorite: (id: number) => currentUser?.favorites.includes(id) ?? false,
    };
    
    // Filter out pending vehicles from public view
    const publicVehicles = vehicles.filter(v => v.status === VehicleStatus.Active || v.status === VehicleStatus.Sold);


    switch (currentPage) {
      case 'home':
        return <HomePage vehicles={publicVehicles} onSearch={() => navigate('search')} onSelectVehicle={handleSelectVehicle} {...commonProps} />;
      case 'search':
        return <SearchResultsPage vehicles={publicVehicles} onSelectVehicle={handleSelectVehicle} {...commonProps} />;
      case 'detail':
        return selectedVehicle ? <VehicleDetailPage vehicle={selectedVehicle} allVehicles={publicVehicles} onSelectSeller={handleSelectSeller} onSelectVehicle={handleSelectVehicle} /> : null;
      case 'comparison':
        // FIX: The prop 'onToggleCompare' was incorrectly passed as 'onToggleCompare' instead of 'handleToggleCompare'.
        return <ComparisonPage vehicles={comparisonList} allVehicles={publicVehicles} onSelectVehicle={handleSelectVehicle} onToggleCompare={handleToggleCompare} />;
      case 'sellerProfile':
        return selectedSeller ? <SellerProfilePage seller={selectedSeller} onSelectVehicle={handleSelectVehicle} {...commonProps} /> : null;
      case 'sell':
        return currentUser ? <SellCarPage currentUser={currentUser} vehicleToEdit={vehicleToEdit} onFormSubmit={handleSellFormSubmit} /> : <LoginPage onNavigateRegister={() => navigate('register')} onLoginSuccess={handleLogin} />;
      case 'dashboard':
        return currentUser ? <DashboardPage user={currentUser} allVehicles={vehicles} onLogout={handleLogout} onNavigateSell={() => navigate('sell')} onEditVehicle={handleEditVehicle} onMessagesUpdate={handleMessagesUpdate} onPromoteVehicle={handlePromoteVehicle} onSelectVehicle={handleSelectVehicle} onDeleteVehicle={handleDeleteVehicle} onUpdateVehicleStatus={handleUpdateVehicleStatus} onDocumentsSubmit={handleUserDocumentSubmit} {...commonProps} /> : <LoginPage onNavigateRegister={() => navigate('register')} onLoginSuccess={handleLogin} />;
      case 'adminDashboard':
        return currentUser && currentUser.isAdmin ? <AdminDashboardPage currentUser={currentUser} allUsers={users} allVehicles={vehicles} onDeleteUser={handleAdminDeleteUser} onVerifyUser={handleAdminVerifyUser} onDeleteVehicle={handleAdminDeleteVehicle} onEditUser={handleAdminEditUser} onApproveVehicle={handleAdminApproveVehicle} onVerifyUserDocuments={handleAdminVerifyUserDocuments} /> : <HomePage vehicles={publicVehicles} onSearch={() => navigate('search')} onSelectVehicle={handleSelectVehicle} {...commonProps} />;
      case 'register':
        return <RegisterPage onNavigateLogin={() => navigate('login')} onRegisterSuccess={handleRegister} />;
      case 'login':
        return <LoginPage onNavigateRegister={() => navigate('register')} onLoginSuccess={handleLogin} />;
      default:
        return <HomePage vehicles={publicVehicles} onSearch={() => navigate('search')} onSelectVehicle={handleSelectVehicle} {...commonProps} />;
    }
  };

  return (
    <div className="flex flex-col min-h-screen font-sans text-gray-800 dark:text-gray-200">
      <Header 
        user={currentUser}
        unreadCount={unreadMessageCount}
        onLogout={handleLogout}
        onNavigateHome={() => navigate('home')}
        onNavigateToSell={() => navigate('sell')}
        onNavigateToDashboard={(view) => navigate('dashboard')}
        onNavigateToAdmin={() => navigate('adminDashboard')}
        onNavigateToRegister={() => navigate('register')}
        onNavigateToLogin={() => navigate('login')}
      />
      <main className="flex-grow container mx-auto px-4 py-8">
        {renderPage()}
      </main>
      <ComparisonBar list={comparisonList} onClear={handleClearCompare} onCompare={() => navigate('comparison')} />
      <Footer />
    </div>
  );
};

export default App;