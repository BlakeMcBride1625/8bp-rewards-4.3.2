import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Database, 
  Users, 
  FileText, 
  Settings, 
  HardDrive, 
  Search,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Eye,
  EyeOff
} from 'lucide-react';

interface User {
  id: string;
  eight_ball_pool_id: string;
  username: string;
  email: string | null;
  discord_id: string | null;
  created_at: string;
  updated_at: string;
  is_active: boolean;
}

interface ClaimRecord {
  id: string;
  eight_ball_pool_id: string;
  website_user_id: string;
  status: string;
  items_claimed: string[];
  error_message: string | null;
  claimed_at: string;
  metadata: any;
}

interface DatabaseStats {
  success: boolean;
  database: {
    type: string;
    status: string;
    userCount: number;
    timestamp: string;
  };
}

const PostgreSQLDBManager: React.FC = () => {
  const [activeView, setActiveView] = useState<'overview' | 'users' | 'claims' | 'tables' | 'query'>('overview');
  const [users, setUsers] = useState<User[]>([]);
  const [claims, setClaims] = useState<ClaimRecord[]>([]);
  const [tables, setTables] = useState<any[]>([]);
  const [stats, setStats] = useState<DatabaseStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [showQuery, setShowQuery] = useState(false);
  const [sqlQuery, setSqlQuery] = useState('');
  const [queryResult, setQueryResult] = useState<any>(null);

  const itemsPerPage = 20;

  useEffect(() => {
    if (activeView === 'overview') {
      fetchStats();
    } else if (activeView === 'users') {
      fetchUsers();
    } else if (activeView === 'claims') {
      fetchClaims();
    } else if (activeView === 'tables') {
      fetchTables();
    }
  }, [activeView, currentPage]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/postgresql-db/');
      const data = await response.json();
      setStats(data);
    } catch (err) {
      setError('Failed to fetch database stats');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const offset = (currentPage - 1) * itemsPerPage;
      const response = await fetch(`/api/postgresql-db/users?limit=${itemsPerPage}&offset=${offset}`);
      const data = await response.json();
      setUsers(data.users);
      setTotalPages(Math.ceil(data.pagination.total / itemsPerPage));
    } catch (err) {
      setError('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  const fetchClaims = async () => {
    try {
      setLoading(true);
      const offset = (currentPage - 1) * itemsPerPage;
      const response = await fetch(`/api/postgresql-db/claims?limit=${itemsPerPage}&offset=${offset}`);
      const data = await response.json();
      setClaims(data.claims);
      setTotalPages(Math.ceil(data.pagination.total / itemsPerPage));
    } catch (err) {
      setError('Failed to fetch claim records');
    } finally {
      setLoading(false);
    }
  };

  const fetchTables = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/postgresql-db/tables');
      const data = await response.json();
      setTables(data.tables);
    } catch (err) {
      setError('Failed to fetch tables');
    } finally {
      setLoading(false);
    }
  };

  const executeQuery = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/postgresql-db/query', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query: sqlQuery }),
      });
      const data = await response.json();
      setQueryResult(data);
    } catch (err) {
      setError('Failed to execute query');
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter(user => 
    user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.eight_ball_pool_id.includes(searchTerm)
  );

  const filteredClaims = claims.filter(claim => 
    claim.eight_ball_pool_id.includes(searchTerm) ||
    claim.status.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const renderOverview = () => (
    <div className="space-y-6">
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-surface-elevated border border-border rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <Users className="w-5 h-5 text-blue-400" />
              <span className="text-sm font-medium text-content-secondary">
                Total Users
              </span>
            </div>
            <div className="text-2xl font-bold text-content-primary mt-1">
              {stats.database.userCount}
            </div>
          </div>
          
          <div className="bg-surface-elevated border border-border rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <Database className="w-5 h-5 text-green-400" />
              <span className="text-sm font-medium text-content-secondary">
                Database Status
              </span>
            </div>
            <div className="text-sm font-bold text-content-primary mt-1">
              {stats.database.status}
            </div>
          </div>
          
          <div className="bg-surface-elevated border border-border rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <FileText className="w-5 h-5 text-purple-400" />
              <span className="text-sm font-medium text-content-secondary">
                Last Updated
              </span>
            </div>
            <div className="text-sm font-bold text-content-primary mt-1">
              {formatDate(stats.database.timestamp)}
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="card">
          <h3 className="text-lg font-semibold text-content-primary mb-4">
            Quick Actions
          </h3>
          <div className="space-y-3">
            <button 
              onClick={() => setActiveView('users')}
              className="w-full btn-outline inline-flex items-center justify-center space-x-2"
            >
              <Users className="w-4 h-4" />
              <span>View All Users</span>
            </button>
            
            <button 
              onClick={() => setActiveView('claims')}
              className="w-full btn-outline inline-flex items-center justify-center space-x-2"
            >
              <FileText className="w-4 h-4" />
              <span>View Claim Records</span>
            </button>
            
            <button 
              onClick={() => setActiveView('tables')}
              className="w-full btn-outline inline-flex items-center justify-center space-x-2"
            >
              <Settings className="w-4 h-4" />
              <span>View Tables</span>
            </button>
          </div>
        </div>
        
        <div className="card">
          <h3 className="text-lg font-semibold text-content-primary mb-4">
            Database Information
          </h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-content-secondary">Type:</span>
              <span className="text-content-primary">PostgreSQL 15</span>
            </div>
            <div className="flex justify-between">
              <span className="text-content-secondary">Host:</span>
              <span className="text-content-primary">localhost:5432</span>
            </div>
            <div className="flex justify-between">
              <span className="text-content-secondary">Database:</span>
              <span className="text-content-primary">8bp_rewards</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderUsers = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-content-primary">
          Users ({users.length})
        </h3>
        <div className="flex items-center space-x-2">
          <Search className="w-4 h-4 text-content-secondary" />
          <input
            type="text"
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input w-64"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full table-auto">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left py-2 px-3 text-content-secondary">ID</th>
              <th className="text-left py-2 px-3 text-content-secondary">Username</th>
              <th className="text-left py-2 px-3 text-content-secondary">8BP ID</th>
              <th className="text-left py-2 px-3 text-content-secondary">Created</th>
              <th className="text-left py-2 px-3 text-content-secondary">Status</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((user) => (
              <tr key={user.id} className="border-b border-border">
                <td className="py-2 px-3 text-content-primary font-mono text-xs">
                  {user.id.substring(0, 8)}...
                </td>
                <td className="py-2 px-3 text-content-primary">
                  {user.username}
                </td>
                <td className="py-2 px-3 text-content-primary font-mono">
                  {user.eight_ball_pool_id}
                </td>
                <td className="py-2 px-3 text-content-secondary text-sm">
                  {formatDate(user.created_at)}
                </td>
                <td className="py-2 px-3">
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    user.is_active 
                      ? 'bg-green-500/10 text-green-400' 
                      : 'bg-red-500/10 text-red-400'
                  }`}>
                    {user.is_active ? 'Active' : 'Inactive'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center space-x-2">
          <button
            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            className="btn-outline disabled:opacity-50"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-content-secondary">
            Page {currentPage} of {totalPages}
          </span>
          <button
            onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
            className="btn-outline disabled:opacity-50"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );

  const renderClaims = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-content-primary">
          Claim Records ({claims.length})
        </h3>
        <div className="flex items-center space-x-2">
          <Search className="w-4 h-4 text-content-secondary" />
          <input
            type="text"
            placeholder="Search claims..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input w-64"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full table-auto">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left py-2 px-3 text-content-secondary">8BP ID</th>
              <th className="text-left py-2 px-3 text-content-secondary">Status</th>
              <th className="text-left py-2 px-3 text-content-secondary">Items</th>
              <th className="text-left py-2 px-3 text-content-secondary">Claimed At</th>
              <th className="text-left py-2 px-3 text-content-secondary">Error</th>
            </tr>
          </thead>
          <tbody>
            {filteredClaims.map((claim) => (
              <tr key={claim.id} className="border-b border-border">
                <td className="py-2 px-3 text-content-primary font-mono">
                  {claim.eight_ball_pool_id}
                </td>
                <td className="py-2 px-3">
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    claim.status === 'success' 
                      ? 'bg-green-500/10 text-green-400' 
                      : 'bg-red-500/10 text-red-400'
                  }`}>
                    {claim.status}
                  </span>
                </td>
                <td className="py-2 px-3 text-content-primary">
                  {claim.items_claimed?.join(', ') || 'N/A'}
                </td>
                <td className="py-2 px-3 text-content-secondary text-sm">
                  {formatDate(claim.claimed_at)}
                </td>
                <td className="py-2 px-3 text-content-secondary text-sm">
                  {claim.error_message || '-'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center space-x-2">
          <button
            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            className="btn-outline disabled:opacity-50"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-content-secondary">
            Page {currentPage} of {totalPages}
          </span>
          <button
            onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
            className="btn-outline disabled:opacity-50"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );

  const renderTables = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-content-primary">
        Database Tables
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {tables.map((table) => (
          <div key={table.table_name} className="card">
            <div className="flex items-center justify-between">
              <h4 className="font-medium text-content-primary">
                {table.table_name}
              </h4>
              <span className="text-xs text-content-secondary">
                {table.table_type}
              </span>
            </div>
            <p className="text-sm text-content-secondary mt-1">
              Schema: {table.table_schema}
            </p>
          </div>
        ))}
      </div>
    </div>
  );

  const renderQuery = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-content-primary">
          SQL Query Interface
        </h3>
        <button
          onClick={() => setShowQuery(!showQuery)}
          className="btn-outline inline-flex items-center space-x-2"
        >
          {showQuery ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          <span>{showQuery ? 'Hide' : 'Show'} Query</span>
        </button>
      </div>

      {showQuery && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-content-secondary mb-2">
              SQL Query (SELECT only)
            </label>
            <textarea
              value={sqlQuery}
              onChange={(e) => setSqlQuery(e.target.value)}
              placeholder="SELECT * FROM registrations LIMIT 10;"
              className="w-full h-32 input font-mono text-sm"
            />
          </div>
          
          <button
            onClick={executeQuery}
            disabled={loading || !sqlQuery.trim()}
            className="btn-primary disabled:opacity-50"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Database className="w-4 h-4" />}
            Execute Query
          </button>
        </div>
      )}

      {queryResult && (
        <div className="card">
          <h4 className="font-medium text-content-primary mb-2">
            Query Result
          </h4>
          <div className="overflow-x-auto">
            <pre className="text-sm text-content-secondary">
              {JSON.stringify(queryResult, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-content-primary">
            PostgreSQL Database Management
          </h2>
          <div className="flex items-center space-x-3">
            <Database className="w-6 h-6 text-content-primary" />
            <span className="text-sm text-content-secondary">
              Database: PostgreSQL
            </span>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex space-x-2 mb-6">
          {[
            { id: 'overview', label: 'Overview', icon: Database },
            { id: 'users', label: 'Users', icon: Users },
            { id: 'claims', label: 'Claims', icon: FileText },
            { id: 'tables', label: 'Tables', icon: Settings },
            { id: 'query', label: 'Query', icon: Search },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveView(tab.id as any);
                  setCurrentPage(1);
                  setSearchTerm('');
                }}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeView === tab.id
                    ? 'bg-surface-elevated text-white'
                    : 'bg-surface-secondary text-content-secondary hover:bg-surface-hover'
                }`}
              >
                <Icon className="w-4 h-4 inline mr-2" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Content */}
        {loading && (
          <div className="flex items-center justify-center py-8">
            <RefreshCw className="w-6 h-6 animate-spin text-content-tertiary" />
            <span className="ml-2 text-content-secondary">Loading...</span>
          </div>
        )}

        {error && (
          <div className="bg-status-error/10 border border-red-500/20 rounded-lg p-4">
            <p className="text-red-400">{error}</p>
          </div>
        )}

        {!loading && !error && (
          <>
            {activeView === 'overview' && renderOverview()}
            {activeView === 'users' && renderUsers()}
            {activeView === 'claims' && renderClaims()}
            {activeView === 'tables' && renderTables()}
            {activeView === 'query' && renderQuery()}
          </>
        )}
      </div>
    </div>
  );
};

export default PostgreSQLDBManager;
