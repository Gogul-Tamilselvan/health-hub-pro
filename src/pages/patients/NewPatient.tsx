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
import { ArrowLeft, Save, UserPlus } from 'lucide-react';
import { mockDoctors, generatePatientId, mockPatients } from '@/data/mockData';
import { toast } from 'sonner';

export default function NewPatient() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    fullName: '',
    age: '',
    gender: '',
    phone: '',
    address: '',
    healthProblem: '',
    assignedDoctorId: '',
  });

  const patientId = generatePatientId(mockPatients.length + 1);

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));

    toast.success('Patient admitted successfully!', {
      description: `Patient ID: ${patientId}`,
    });

    setIsSubmitting(false);
    navigate('/patients');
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
          {/* Patient ID */}
          <div className="card-medical p-6">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <UserPlus className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Auto-generated Patient ID</p>
                <p className="text-2xl font-bold text-primary font-mono">{patientId}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Full Name */}
              <div className="md:col-span-2 space-y-2">
                <Label htmlFor="fullName">Full Name *</Label>
                <Input
                  id="fullName"
                  value={formData.fullName}
                  onChange={(e) => handleChange('fullName', e.target.value)}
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
                  value={formData.assignedDoctorId} 
                  onValueChange={(v) => handleChange('assignedDoctorId', v)}
                >
                  <SelectTrigger id="doctor">
                    <SelectValue placeholder="Select doctor" />
                  </SelectTrigger>
                  <SelectContent>
                    {mockDoctors.map((doctor) => (
                      <SelectItem key={doctor.id} value={doctor.id}>
                        {doctor.name} - {doctor.specialization}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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
                <Label htmlFor="healthProblem">Health Problem / Symptoms *</Label>
                <Textarea
                  id="healthProblem"
                  value={formData.healthProblem}
                  onChange={(e) => handleChange('healthProblem', e.target.value)}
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
            <Button type="submit" className="btn-medical gap-2" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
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
