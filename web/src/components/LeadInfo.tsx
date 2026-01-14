import { useState, useEffect } from 'react';
import { api, type LeadData } from '../api/client';
import './LeadForm.css';

interface LeadInfoProps {
  userId: string;
  refreshTrigger?: number;
}

export default function LeadInfo({ userId, refreshTrigger }: LeadInfoProps) {
  const [leadData, setLeadData] = useState<LeadData | null>(null);
  const [loading, setLoading] = useState(false);

  const loadLeadData = async () => {
    try {
      setLoading(true);
      const data = await api.getLeadData(userId);
      setLeadData(data);
    } catch (error) {
      console.error('Failed to load lead data:', error);
      setLeadData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeadData();
  }, [userId, refreshTrigger]);

  return (
    <div className="lead-form-container">
      <h2>Информация о лиде</h2>

      <div className="lead-info">
        <div className="form-group">
          <label>Имя</label>
          <div className="info-value">
            {loading ? '...' : leadData?.contactName || '-'}
          </div>
        </div>

        <div className="form-group">
          <label>Телефон</label>
          <div className="info-value">
            {loading ? '...' : leadData?.phone || '-'}
          </div>
        </div>

        <div className="form-group">
          <label>Заказ</label>
          <div className="info-value">
            {loading ? '...' : leadData?.product || '-'}
          </div>
        </div>
      </div>

      <div className="info-note">
        <small>Данные обновляются автоматически по мере диалога</small>
      </div>
    </div>
  );
}
