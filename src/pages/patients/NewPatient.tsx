import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageHeader } from '@/components/ui/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ArrowLeft, Save, UserPlus, Loader2 } from 'lucide-react';
import { useDoctors } from '@/hooks/useDoctors';
import { useCreatePatient } from '@/hooks/usePatients';
import { toast } from 'sonner';
import type { Gender } from '@/types/database';

export default function NewPatient() {
  const navigate = useNavigate();
  const { data: doctors, isLoading: doctorsLoading } = useDoctors();
  const createPatient = useCreatePatient();
  
  const [formData, setFormData] = useState({
    full_name: '',
    age: '',
    gender: '' as Gender | '',
    phone: '',
    address: '',
    health_problem: '',
    assigned_doctor_id: '',
  });

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.gender || !formData.assigned_doctor_id) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      await createPatient.mutateAsync({
        full_name: formData.full_name,
        age: parseInt(formData.age),
        gender: formData.gender as Gender,
        phone: formData.phone,
        address: formData.address,
        health_problem: formData.health_problem,
        assigned_doctor_id: formData.assigned_doctor_id,
      });

      toast.success('Patient admitted successfully!');
      navigate('/patients');
    } catch (error: any) {
      toast.error('Failed to admit patient: ' + error.message);
    }
  };

  return (
    <MainLayout requiredRoles={['admin', 'receptionist']}>
      <PageHeader 
        title="Admit New Patient"
        description="Fill in the patient details for admission"
      >
        <Button variant="outline" onClick={() => navigate('/patients')} className="gap-2">
          <ArrowLeft className="w-4 h-4" />
          Back
        </Button>
      </PageHeader>

      <div className="max-w-3xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Patient Info */}
          <div className="card-medical p-6">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <UserPlus className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">New Patient Admission</p>
                <p className="text-lg font-semibold text-foreground">Patient ID will be auto-generated</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Full Name */}
              <div className="md:col-span-2 space-y-2">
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
                <Label htmlFor="age">Age *</Label>
                <Input
                  id="age"
                  type="number"
                  min="0"
                  max="150"
                  value={formData.age}
                  onChange={(e) => handleChange('age', e.target.value)}
                  placeholder="Enter age"
                  required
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
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number *</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  placeholder="+1 555-0100"
                  required
                />
              </div>

              {/* Assigned Doctor */}
              <div className="space-y-2">
                <Label htmlFor="doctor">Assigned Doctor *</Label>
                <Select 
                  value={formData.assigned_doctor_id} 
                  onValueChange={(v) => handleChange('assigned_doctor_id', v)}
                  disabled={doctorsLoading}
                >
                  <SelectTrigger id="doctor">
                    <SelectValue placeholder={doctorsLoading ? "Loading..." : "Select doctor"} />
                  </SelectTrigger>
                  <SelectContent>
                    {doctors?.map((doctor) => (
                      <SelectItem key={doctor.id} value={doctor.id}>
                        {doctor.full_name} - {doctor.specialization}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {doctors?.length === 0 && (
                  <p className="text-sm text-destructive">No doctors available. Please add doctors first.</p>
                )}
              </div>

              {/* Address */}
              <div className="md:col-span-2 space-y-2">
                <Label htmlFor="address">Address *</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => handleChange('address', e.target.value)}
                  placeholder="Enter full address"
                  required
                />
              </div>

              {/* Health Problem */}
              <div className="md:col-span-2 space-y-2">
                <Label htmlFor="health_problem">Health Problem / Symptoms *</Label>
                <Textarea
                  id="health_problem"
                  value={formData.health_problem}
                  onChange={(e) => handleChange('health_problem', e.target.value)}
                  placeholder="Describe the patient's health problem or symptoms..."
                  rows={4}
                  required
                />
              </div>
            </div>
          </div>

          {/* Submit */}
          <div className="flex items-center justify-end gap-4">
            <Button type="button" variant="outline" onClick={() => navigate('/patients')}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              className="btn-medical gap-2" 
              disabled={createPatient.isPending || doctors?.length === 0}
            >
              {createPatient.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Admitting...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Admit Patient
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </MainLayout>
  );
}
