import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageHeader } from '@/components/ui/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ArrowLeft, Save, UserPlus, Loader2 } from 'lucide-react';
import { useCreatePatient } from '@/hooks/usePatients';
import { toast } from 'sonner';
import type { Gender } from '@/types/database';

export default function NewPatient() {
  const navigate = useNavigate();
  const createPatient = useCreatePatient();
  
  const [formData, setFormData] = useState({
    full_name: '',
    age: '',
    gender: '' as Gender | '',
    phone: '',
    health_problem: '',
    consultation_fee: '',
    is_paid: false,
  });

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.gender) {
      toast.error('Please select gender');
      return;
    }

    try {
      await createPatient.mutateAsync({
        full_name: formData.full_name,
        age: formData.age ? parseInt(formData.age) : 0,
        gender: formData.gender as Gender,
        phone: formData.phone || '-',
        health_problem: formData.health_problem || '-',
        consultation_fee: formData.consultation_fee ? parseFloat(formData.consultation_fee) : 0,
        is_paid: formData.is_paid,
      });

      toast.success('Patient added successfully!');
      navigate('/patients');
    } catch (error: any) {
      toast.error('Failed to add patient: ' + error.message);
    }
  };

  return (
    <MainLayout requiredRoles={['admin', 'receptionist']}>
      <PageHeader 
        title="Add New Patient"
        description="Register a new patient for today"
      >
        <Button variant="outline" onClick={() => navigate('/patients')} className="gap-2">
          <ArrowLeft className="w-4 h-4" />
          Back
        </Button>
      </PageHeader>

      <div className="max-w-2xl">
        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
          <div className="card-medical p-4 sm:p-6">
            <div className="flex items-center gap-3 sm:gap-4 mb-4 sm:mb-6">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <UserPlus className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
              </div>
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">New Patient Registration</p>
                <p className="text-base sm:text-lg font-semibold text-foreground">Patient ID will be auto-generated</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              {/* Full Name */}
              <div className="sm:col-span-2 space-y-2">
                <Label htmlFor="full_name">Full Name *</Label>
                <Input
                  id="full_name"
                  value={formData.full_name}
                  onChange={(e) => handleChange('full_name', e.target.value)}
                  placeholder="Enter patient's full name"
                  required
                />
              </div>

              {/* Age */}
              <div className="space-y-2">
                <Label htmlFor="age">Age</Label>
                <Input
                  id="age"
                  type="number"
                  min="0"
                  max="150"
                  value={formData.age}
                  onChange={(e) => handleChange('age', e.target.value)}
                  placeholder="Enter age (optional)"
                />
              </div>

              {/* Gender */}
              <div className="space-y-2">
                <Label htmlFor="gender">Gender *</Label>
                <Select value={formData.gender} onValueChange={(v) => handleChange('gender', v)}>
                  <SelectTrigger id="gender">
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Phone */}
              <div className="sm:col-span-2 space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  placeholder="+91 98765 43210 (optional)"
                />
              </div>

              {/* Health Problem */}
              <div className="sm:col-span-2 space-y-2">
                <Label htmlFor="health_problem">Health Problem / Reason for Visit</Label>
                <Textarea
                  id="health_problem"
                  value={formData.health_problem}
                  onChange={(e) => handleChange('health_problem', e.target.value)}
                  placeholder="Describe the patient's health problem (optional)"
                  rows={3}
                />
              </div>

              {/* Consultation Fee */}
              <div className="space-y-2">
                <Label htmlFor="consultation_fee">Consultation Fee (₹)</Label>
                <Input
                  id="consultation_fee"
                  type="number"
                  min="0"
                  value={formData.consultation_fee}
                  onChange={(e) => handleChange('consultation_fee', e.target.value)}
                  placeholder="Enter amount"
                />
              </div>

              {/* Payment Status */}
              <div className="space-y-2 flex items-end">
                <div className="flex items-center space-x-3 h-10">
                  <Checkbox
                    id="is_paid"
                    checked={formData.is_paid}
                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_paid: checked as boolean }))}
                  />
                  <Label htmlFor="is_paid" className="cursor-pointer">
                    Payment Received
                  </Label>
                </div>
              </div>
            </div>
          </div>

          {/* Submit */}
          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3 sm:gap-4">
            <Button type="button" variant="outline" onClick={() => navigate('/patients')}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              className="btn-medical gap-2" 
              disabled={createPatient.isPending}
            >
              {createPatient.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Adding...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Add Patient
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </MainLayout>
  );
}
