import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [organization, setOrganization] = useState(null);
  const [organizations, setOrganizations] = useState([]);
  const [loading, setLoading] = useState(true);

  const refreshProfile = async () => {
    const token = localStorage.getItem('nexora_token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      setOrganization(data.organization);
      setOrganizations(data.organizations || []);
      if (data.organization?._id) {
        localStorage.setItem('nexora_org_id', data.organization._id);
      }
    } catch (_) {
      localStorage.removeItem('nexora_token');
      localStorage.removeItem('nexora_org_id');
      setUser(null);
      setOrganization(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshProfile();
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('nexora_token', data.accessToken);
    localStorage.setItem('nexora_org_id', data.organization._id);
    setUser(data.user);
    setOrganization(data.organization);
    setOrganizations(data.organizations || []);
    return data;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('nexora_token', data.accessToken);
    localStorage.setItem('nexora_org_id', data.organization._id);
    setUser(data.user);
    setOrganization(data.organization);
    setOrganizations(data.organizations || []);
    return data;
  };

  const switchOrganization = async (organizationId) => {
    const { data } = await api.post('/organizations/switch', { organizationId });
    localStorage.setItem('nexora_token', data.accessToken);
    localStorage.setItem('nexora_org_id', data.organization._id);
    setOrganization(data.organization);
    await refreshProfile();
    return data;
  };

  const createOrganization = async (payload) => {
    const { data } = await api.post('/organizations', payload);
    localStorage.setItem('nexora_token', data.accessToken);
    localStorage.setItem('nexora_org_id', data.organization._id);
    await refreshProfile();
    return data;
  };

  const logout = () => {
    localStorage.removeItem('nexora_token');
    localStorage.removeItem('nexora_org_id');
    setUser(null);
    setOrganization(null);
    setOrganizations([]);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        organization,
        organizations,
        loading,
        login,
        register,
        logout,
        switchOrganization,
        createOrganization,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
