'use client'

import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { AlertCircle, Loader2 } from 'lucide-react'
import { CreateFranchiseRequest, franchiseAnalyticsClient } from '@/lib/franchise-analytics-client'
import { useToast } from '@/hooks/use-toast'

interface AddFranchiseModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export default function AddFranchiseModal({ open, onOpenChange, onSuccess }: AddFranchiseModalProps) {
  const { toast } = useToast()
  const [formData, setFormData] = useState<CreateFranchiseRequest>({
    name: '',
    owner_name: '',
    owner_type: 'individual',
    business_registration_number: '',
    tax_id: '',
    contact_email: '',
    contact_phone: '',
    contract_start: '',
    contract_end: '',
    commission_type: 'percentage',
    commission_rate: 0.10,
    commission_fixed_amount: undefined,
    address: ''
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleInputChange = (field: keyof CreateFranchiseRequest, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))

    // Clear commission fields based on type
    if (field === 'commission_type') {
      if (value === 'percentage') {
        setFormData(prev => ({
          ...prev,
          commission_type: 'percentage',
          commission_rate: 0.10,
          commission_fixed_amount: undefined
        }))
      } else {
        setFormData(prev => ({
          ...prev,
          commission_type: 'fixed',
          commission_rate: undefined,
          commission_fixed_amount: 50000 // Default ¥500
        }))
      }
    }
  }

  const validateForm = (): string | null => {
    if (!formData.name.trim()) return 'Franchise name is required'
    if (!formData.owner_name.trim()) return 'Owner name is required'
    if (!formData.contact_email.trim()) return 'Contact email is required'
    if (!formData.contact_phone?.trim()) return 'Contact phone is required'
    if (!formData.contract_start) return 'Contract start date is required'
    
    if (formData.owner_type === 'business' && !formData.business_registration_number?.trim()) {
      return 'Business registration number is required for business entities'
    }

    if (formData.commission_type === 'percentage') {
      if (!formData.commission_rate || formData.commission_rate <= 0 || formData.commission_rate >= 1) {
        return 'Commission rate must be between 0% and 100%'
      }
    } else {
      if (!formData.commission_fixed_amount || formData.commission_fixed_amount <= 0) {
        return 'Commission fixed amount must be greater than 0'
      }
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(formData.contact_email)) {
      return 'Please enter a valid email address'
    }

    return null
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    const validationError = validateForm()
    if (validationError) {
      setError(validationError)
      return
    }

    setLoading(true)
    setError(null)

    try {
      // Clean up the data before submission
      const submitData: CreateFranchiseRequest = {
        ...formData,
        business_registration_number: formData.owner_type === 'business' ? formData.business_registration_number : undefined,
        tax_id: formData.tax_id || undefined,
        contact_phone: formData.contact_phone || undefined,
        contract_end: formData.contract_end || undefined,
        address: formData.address || undefined,
        commission_rate: formData.commission_type === 'percentage' ? formData.commission_rate : undefined,
        commission_fixed_amount: formData.commission_type === 'fixed' ? formData.commission_fixed_amount : undefined
      }

      await franchiseAnalyticsClient.createFranchise(submitData)
      
      // Show success toast with invitation info
      toast({
        title: "Franchise Created Successfully! 🎉",
        description: `An invitation email has been sent to ${formData.contact_email}. The franchisee will receive an email to set up their account.`,
        variant: "default",
      })
      
      // Reset form
      setFormData({
        name: '',
        owner_name: '',
        owner_type: 'individual',
        business_registration_number: '',
        tax_id: '',
        contact_email: '',
        contact_phone: '',
        contract_start: '',
        contract_end: '',
        commission_type: 'percentage',
        commission_rate: 0.10,
        commission_fixed_amount: undefined,
        address: ''
      })

      onSuccess()
      onOpenChange(false)
    } catch (error) {
      console.error('Error creating franchise:', error)
      setError('Failed to create franchise. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Franchise</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center">
              <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
              <span className="text-red-700">{error}</span>
            </div>
          )}

          {/* Basic Information */}
          <div className="space-y-4">
            <h3 className="font-medium text-lg">Basic Information</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">Franchise Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  placeholder="Tokyo Central Massage"
                />
              </div>
              
              <div>
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                  placeholder="1-1-1 Shibuya, Tokyo"
                />
              </div>
            </div>
          </div>

          {/* Owner Information */}
          <div className="space-y-4">
            <h3 className="font-medium text-lg">Owner Information</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="owner_type">Owner Type *</Label>
                <Select value={formData.owner_type} onValueChange={(value: 'individual' | 'business') => handleInputChange('owner_type', value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="individual">Individual</SelectItem>
                    <SelectItem value="business">Business Entity</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="owner_name">Owner Name *</Label>
                <Input
                  id="owner_name"
                  value={formData.owner_name}
                  onChange={(e) => handleInputChange('owner_name', e.target.value)}
                  placeholder={formData.owner_type === 'business' ? 'Company Name' : 'Full Name'}
                />
              </div>
            </div>

            {formData.owner_type === 'business' && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="business_registration_number">Business Registration Number *</Label>
                  <Input
                    id="business_registration_number"
                    value={formData.business_registration_number}
                    onChange={(e) => handleInputChange('business_registration_number', e.target.value)}
                    placeholder="123-45-67890"
                  />
                </div>
                
                <div>
                  <Label htmlFor="tax_id">Tax ID</Label>
                  <Input
                    id="tax_id"
                    value={formData.tax_id}
                    onChange={(e) => handleInputChange('tax_id', e.target.value)}
                    placeholder="T123456789"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Contact Information */}
          <div className="space-y-4">
            <h3 className="font-medium text-lg">Contact Information</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="contact_email">Contact Email *</Label>
                <Input
                  id="contact_email"
                  type="email"
                  value={formData.contact_email}
                  onChange={(e) => handleInputChange('contact_email', e.target.value)}
                  placeholder="owner@franchise.com"
                />
              </div>
              
              <div>
                <Label htmlFor="contact_phone">Contact Phone *</Label>
                <Input
                  id="contact_phone"
                  value={formData.contact_phone}
                  onChange={(e) => handleInputChange('contact_phone', e.target.value)}
                  placeholder="+81-3-1234-5678"
                />
              </div>
            </div>
          </div>

          {/* Contract Information */}
          <div className="space-y-4">
            <h3 className="font-medium text-lg">Contract Information</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="contract_start">Contract Start Date *</Label>
                <Input
                  id="contract_start"
                  type="date"
                  value={formData.contract_start}
                  onChange={(e) => handleInputChange('contract_start', e.target.value)}
                />
              </div>
              
              <div>
                <Label htmlFor="contract_end">Contract End Date</Label>
                <Input
                  id="contract_end"
                  type="date"
                  value={formData.contract_end}
                  onChange={(e) => handleInputChange('contract_end', e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Payment Structure Information */}
          <div className="space-y-4">
            <h3 className="font-medium text-lg">Payment Structure</h3>
            
            <div>
              <Label htmlFor="commission_type">Payment Type *</Label>
              <Select value={formData.commission_type} onValueChange={(value: 'percentage' | 'fixed') => handleInputChange('commission_type', value)}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="percentage">Commission (% of Revenue)</SelectItem>
                  <SelectItem value="fixed">Fixed Monthly Fee</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {formData.commission_type === 'percentage' ? (
              <div>
                <Label htmlFor="commission_rate">Commission Rate (%) *</Label>
                <Input
                  id="commission_rate"
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  value={(formData.commission_rate || 0) * 100}
                  onChange={(e) => handleInputChange('commission_rate', parseFloat(e.target.value) / 100)}
                  placeholder="10.0"
                />
                <p className="text-sm text-gray-500 mt-1">
                  Franchisee pays {((formData.commission_rate || 0) * 100).toFixed(1)}% of their monthly revenue
                </p>
              </div>
            ) : (
              <div>
                <Label htmlFor="commission_fixed_amount">Fixed Monthly Fee (¥) *</Label>
                <Input
                  id="commission_fixed_amount"
                  type="number"
                  min="0"
                  step="1000"
                  value={((formData.commission_fixed_amount || 0) / 100).toString()}
                  onChange={(e) => handleInputChange('commission_fixed_amount', parseInt(e.target.value) * 100)}
                  placeholder="50000"
                />
                <p className="text-sm text-gray-500 mt-1">
                  Franchisee pays ¥{((formData.commission_fixed_amount || 0) / 100).toLocaleString()} per month
                </p>
              </div>
            )}
          </div>

          {/* Form Actions */}
          <div className="flex justify-end space-x-3 pt-6">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Creating...
                </>
              ) : (
                'Create Franchise'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}