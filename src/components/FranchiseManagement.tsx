"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Search,
  Plus,
  Building2,
  Users,
  DollarSign,
  AlertCircle,
  BarChart3,
  TableIcon,
} from "lucide-react";
import {
  FranchiseDetails,
  FranchiseStats,
  franchiseAnalyticsClient,
} from "@/lib/franchise-analytics-client";
import { useAuth } from "@/components/AuthWrapper";
import AddFranchiseModal from "@/components/franchise/AddFranchiseModal";
import FranchiseDetailsModal from "@/components/franchise/FranchiseDetailsModal";
import FranchisePerformanceDashboard from "@/components/FranchisePerformanceDashboard";

export default function FranchiseManagement() {
  const { profile } = useAuth();
  const [franchises, setFranchises] = useState<FranchiseDetails[]>([]);
  const [stats, setStats] = useState<FranchiseStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedFranchise, setSelectedFranchise] = useState<FranchiseDetails | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'analytics'>('list');

  useEffect(() => {
    if (profile?.role === "master_admin") {
      loadData();
    } else {
      setError("Access denied. Master admin privileges required.");
      setLoading(false);
    }
  }, [profile]);

  // const loadData = async () => {
  //   setLoading(true);
  //   setError(null);
  //   // try {
  //   //   const [franchisesData, statsData] = await Promise.all([
  //   //     franchiseAnalyticsClient.getFranchises(),
  //   //     franchiseAnalyticsClient.getFranchiseStats(),
  //   //   ]);

  //   //   setFranchises(franchisesData);
  //   //   setStats(statsData);
  //   // } catch (error) {
  //   //   console.error("Error loading franchise data:", error);
  //   //   setError("Failed to load franchise data. Please try again.");
  //   // } finally {
  //   //   setLoading(false);
  //   // }
  //   try{
  //     const response = await fetch('/api/franchise')
  //     if (!response.ok) {
  //       throw new Error('Failed to fetch franchises')
  //     }
  //     const franchisesData = await response.json()

  //     const statsResponse = await fetch('/api/franchise/stats')
  //     if (!statsResponse.ok) {
  //       throw new Error('Failed to fetch franchise stats')
  //     }
  //     const statsData = await statsResponse.json()

  //     setFranchises(franchisesData)
  //     setStats(statsData)
  //   } catch (error) {
  //     console.error("Error loading franchise data:", error);
  //     setError("Failed to load franchise data. Please try again.");
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  // const filteredFranchises = franchises.filter(
  //   (franchise) =>
  //     franchise.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
  //     franchise.owner_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
  //     franchise.contact_email.toLowerCase().includes(searchQuery.toLowerCase())
  // );
// ...existing code...
const loadData = async () => {
  setLoading(true);
  setError(null);
  try{
    const response = await fetch('/api/franchise')
    if (!response.ok) {
      throw new Error('Failed to fetch franchises')
    }
    const franchisesResponse = await response.json()

    const statsResponse = await fetch('/api/franchise/stats')
    if (!statsResponse.ok) {
      throw new Error('Failed to fetch franchise stats')
    }
    const statsData = await statsResponse.json()

    // Extract the franchises array from the response object
    setFranchises(franchisesResponse.franchises || [])
    setStats(statsData)
  } catch (error) {
    console.error("Error loading franchise data:", error);
    setError("Failed to load franchise data. Please try again.");
  } finally {
    setLoading(false);
  }
};
// ...existing code...
  const filteredFranchises = Array.isArray(franchises)
  ? franchises.filter((franchise) =>
      (franchise?.name ?? '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (franchise?.owner_name ?? '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (franchise?.contact_email ?? '').toLowerCase().includes(searchQuery.toLowerCase())
    )
  : [];

  const getStatusBadge = (status: string | null) => {
    const statusColors = {
      active: "bg-green-100 text-green-800",
      inactive: "bg-gray-100 text-gray-800",
      suspended: "bg-yellow-100 text-yellow-800",
      terminated: "bg-red-100 text-red-800",
    };
    const displayStatus = status || "inactive";
    return (
      <Badge
        className={
          statusColors[displayStatus as keyof typeof statusColors] ||
          statusColors.inactive
        }
      >
        {displayStatus.charAt(0).toUpperCase() + displayStatus.slice(1)}
      </Badge>
    );
  };

  const getCommissionDisplay = (franchise: FranchiseDetails) => {
    if (franchise.commission_type === "percentage") {
      return `${((franchise.commission_rate || 0) * 100).toFixed(1)}%`;
    } else {
      return `¥${(
        (franchise.commission_fixed_amount || 0) / 100
      ).toLocaleString()}/mo`;
    }
  };

  const getOwnerTypeDisplay = (franchise: FranchiseDetails) => {
    if (franchise.owner_type === "business") {
      return (
        <div>
          <div className="font-medium">{franchise.owner_name}</div>
          <div className="text-xs text-gray-500">Business Entity</div>
          {franchise.business_registration_number && (
            <div className="text-xs text-gray-400">
              Reg: {franchise.business_registration_number}
            </div>
          )}
        </div>
      );
    }
    return (
      <div>
        <div className="font-medium">{franchise.owner_name}</div>
        <div className="text-xs text-gray-500">Individual</div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <p className="text-red-600 font-medium">{error}</p>
          <Button onClick={loadData} className="mt-4">
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Franchise Management
            </h1>
            <p className="text-gray-600 mt-2">
              {viewMode === 'list' ? 'Manage all franchise locations and owners' : 'Analyze franchise performance and trends'}
            </p>
          </div>
          
          {/* View Mode Toggle */}
          <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1">
            <Button
              variant={viewMode === 'list' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('list')}
              className="h-9 px-4"
            >
              <TableIcon className="h-4 w-4 mr-2" />
              Franchises
            </Button>
            <Button
              variant={viewMode === 'analytics' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('analytics')}
              className="h-9 px-4"
            >
              <BarChart3 className="h-4 w-4 mr-2" />
              Analytics
            </Button>
          </div>
        </div>
        
        {viewMode === 'list' && (
          <Button
            className="bg-blue-600 hover:bg-blue-700"
            onClick={() => setShowAddModal(true)}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Franchise
          </Button>
        )}
      </div>

      {/* Content based on view mode */}
      {viewMode === 'analytics' ? (
        <FranchisePerformanceDashboard />
      ) : (
        <>
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-700">
              Total Franchises
            </CardTitle>
            <div className="p-2 bg-blue-100 rounded-lg">
              <Building2 className="h-4 w-4 text-blue-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">
              {stats?.totalFranchises || 0}
            </div>
            <p className="text-xs text-green-600 flex items-center mt-1">
              <span className="mr-1">↗</span>+
              {stats?.newFranchisesThisMonth || 0} this month
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-700">
              Active Franchises
            </CardTitle>
            <div className="p-2 bg-green-100 rounded-lg">
              <Users className="h-4 w-4 text-green-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">
              {stats?.activeFranchises || 0}
            </div>
            <p className="text-xs text-gray-600 flex items-center mt-1">
              <span className="mr-1">●</span>
              {stats?.inactiveFranchises || 0} inactive,{" "}
              {stats?.suspendedFranchises || 0} suspended
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-700">
              Total Revenue
            </CardTitle>
            <div className="p-2 bg-yellow-100 rounded-lg">
              <DollarSign className="h-4 w-4 text-yellow-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">
              ¥{(stats?.totalRevenue || 0).toLocaleString()}
            </div>
            <p
              className={`text-xs flex items-center mt-1 ${
                (stats?.revenueGrowth || 0) >= 0
                  ? "text-green-600"
                  : "text-red-600"
              }`}
            >
              <span className="mr-1">
                {(stats?.revenueGrowth || 0) >= 0 ? "↗" : "↘"}
              </span>
              {Math.abs(stats?.revenueGrowth || 0).toFixed(1)}% from last month
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Franchise Directory</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search franchises by name, owner, or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Franchise Name</TableHead>
                  <TableHead>Owner</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Commission</TableHead>
                  <TableHead>Revenue</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredFranchises.map((franchise) => (
                  // <TableRow key={franchise.id}>
                  //   <TableCell>
                  //     <div>
                  //       <div className="font-medium">{franchise.name}</div>
                  //       <div className="text-xs text-gray-400">
                  //         {franchise.locations.length} location
                  //         {franchise.locations.length !== 1 ? "s" : ""}
                  //       </div>
                  //     </div>
                  //   </TableCell>
                  //   <TableCell>{getOwnerTypeDisplay(franchise)}</TableCell>
                  //   <TableCell>
                  //     <div>
                  //       <div className="text-sm">{franchise.contact_email}</div>
                  //       <div className="text-sm text-gray-500">
                  //         {franchise.contact_phone}
                  //       </div>
                  //     </div>
                  //   </TableCell>
                  //   <TableCell>
                  //     <div>
                  //       <div className="font-medium">
                  //         {getCommissionDisplay(franchise)}
                  //       </div>
                  //       <div className="text-xs text-gray-500">
                  //         {franchise.commission_type === "percentage"
                  //           ? "Commission"
                  //           : "Monthly Fee"}
                  //       </div>
                  //     </div>
                  //   </TableCell>
                  //   <TableCell>
                  //     <div>
                  //       <div className="font-medium">
                  //         ¥
                  //         {(franchise.stats.totalRevenue || 0).toLocaleString()}
                  //       </div>
                  //       <div className="text-xs text-gray-500">
                  //         {franchise.stats.totalUsers || 0} users,{" "}
                  //         {franchise.stats.totalSessions || 0} sessions
                  //       </div>
                  //     </div>
                  //   </TableCell>
                  //   <TableCell>{getStatusBadge(franchise.status)}</TableCell>
                  //   <TableCell>
                  //     <Button 
                  //       variant="outline" 
                  //       size="sm"
                  //       onClick={() => {
                  //         setSelectedFranchise(franchise)
                  //         setShowDetailsModal(true)
                  //       }}
                  //     >
                  //       View Details
                  //     </Button>
                  //   </TableCell>
                  // </TableRow>
                  // ...existing code...
                  <TableRow key={franchise.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{franchise.name}</div>
                        <div className="text-xs text-gray-400">
                          {franchise.locations?.length || 0} location
                          {(franchise.locations?.length || 0) !== 1 ? "s" : ""}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{getOwnerTypeDisplay(franchise)}</TableCell>
                    <TableCell>
                      <div>
                        <div className="text-sm">{franchise.contact_email}</div>
                        <div className="text-sm text-gray-500">
                          {franchise.contact_phone}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">
                          {getCommissionDisplay(franchise)}
                        </div>
                        <div className="text-xs text-gray-500">
                          {franchise.commission_type === "percentage"
                            ? "Commission"
                            : "Monthly Fee"}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">
                          ¥
                          {(franchise.stats?.totalRevenue || 0).toLocaleString()}
                        </div>
                        <div className="text-xs text-gray-500">
                          {franchise.stats?.totalUsers || 0} users,{" "}
                          {franchise.stats?.totalSessions || 0} sessions
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{getStatusBadge(franchise.status)}</TableCell>
                    <TableCell>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => {
                          setSelectedFranchise(franchise)
                          setShowDetailsModal(true)
                        }}
                      >
                        View Details
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
        </>
      )}

      {/* Modals - Always available regardless of view mode */}
      {/* Add Franchise Modal */}
      <AddFranchiseModal
        open={showAddModal}
        onOpenChange={setShowAddModal}
        onSuccess={loadData}
      />

      {/* Franchise Details Modal */}
      <FranchiseDetailsModal
        franchise={selectedFranchise}
        open={showDetailsModal}
        onOpenChange={setShowDetailsModal}
        onSuccess={loadData}
      />
    </div>
  );
}
