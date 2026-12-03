/**
 * Supabase Database, Storage & Realtime Service (Phase 2).
 * Maps PostgreSQL snake_case rows to the camelCase objects expected by
 * WorkBridge React components.
 */
import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabase';
import { isMissingSchemaError } from './authService';

function mapWorkerRow(wp) {
  const profile = wp.profile || {};
  return {
    id: wp.id,
    userId: wp.user_id,
    name: profile.name || 'Skilled Worker',
    profession: wp.profession,
    experienceYears: wp.experience_years ?? 0,
    rating: Number(wp.rating_avg ?? 5.0),
    reviewCount: wp.review_count ?? 0,
    completedJobs: wp.completed_jobs ?? 0,
    visitChargeINR: wp.visit_charge_inr ?? 300,
    hourlyRateINR: wp.hourly_rate_inr ?? 200,
    state: profile.state || 'Maharashtra',
    district: profile.district || '',
    city: profile.city || '',
    village: profile.village || '',
    availability: wp.availability || 'Available',
    certificateStatus: wp.certificate_status || 'Not Submitted',
    certificateTitle: wp.certificate_title || '',
    featured: Boolean(wp.featured),
    suspended: Boolean(profile.suspended),
    phone: profile.phone || '',
    email: profile.email || '',
    avatarUrl: profile.avatar_url || '',
    bio: wp.bio || '',
    skills: Array.isArray(wp.worker_skills)
      ? wp.worker_skills.map((s) => s.skill_name)
      : [],
    portfolio: Array.isArray(wp.worker_portfolios)
      ? wp.worker_portfolios.map((p) => ({
          id: p.id,
          title: p.title,
          caption: p.caption || '',
          imageUrl: p.image_url,
        }))
      : [],
    workingHours: wp.working_hours || '8:00 AM – 7:00 PM',
    languages: Array.isArray(wp.languages) && wp.languages.length > 0
      ? wp.languages
      : ['Marathi', 'Hindi'],
  };
}

function mapCustomerRow(p) {
  return {
    id: p.id,
    userId: p.id,
    name: p.name,
    email: p.email,
    phone: p.phone || '',
    role: p.role,
    state: p.state || 'Maharashtra',
    district: p.district || '',
    city: p.city || '',
    village: p.village || '',
    address: p.address || '',
    joinedAt: p.created_at ? String(p.created_at).slice(0, 10) : '',
    suspended: Boolean(p.suspended),
    avatarUrl: p.avatar_url || '',
  };
}

function mapRequestRow(r) {
  return {
    id: r.id,
    customerId: r.customer_id,
    customerName: r.customer?.name || 'Customer',
    customerPhone: r.customer?.phone || '',
    workerId: r.worker_id,
    workerName: r.worker?.profile?.name || 'Worker',
    workerProfession: r.worker?.profession || r.category,
    category: r.category,
    description: r.description,
    preferredDate: r.preferred_date,
    preferredTime: r.preferred_time,
    location: r.location,
    address: r.address,
    notes: r.notes || '',
    estimatedAmountINR: r.estimated_amount_inr ?? 350,
    status: r.status,
    createdAt: r.created_at,
    hasReview: Boolean(r.hasReview),
  };
}

function mapReviewRow(rev) {
  return {
    id: rev.id,
    workerId: rev.worker_id,
    customerId: rev.customer_id,
    customerName: rev.customer?.name || 'Customer',
    requestId: rev.request_id || null,
    rating: Number(rev.rating),
    comment: rev.comment,
    createdAt: rev.created_at ? String(rev.created_at).slice(0, 10) : '',
  };
}

function mapMessageRow(m) {
  return {
    id: m.id,
    senderId: m.sender_id,
    senderRole: m.sender_role,
    text: m.body,
    isRead: Boolean(m.is_read),
    timestamp: m.created_at,
  };
}

function mapConversationRow(c) {
  const messages = Array.isArray(c.messages)
    ? [...c.messages]
        .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
        .map(mapMessageRow)
    : [];

  return {
    id: c.id,
    customerId: c.customer_id,
    customerName: c.customer?.name || 'Customer',
    workerId: c.worker_id,
    workerName: c.worker?.profile?.name || 'Worker',
    workerProfession: c.worker?.profession || 'Skilled Worker',
    unreadByCustomer: messages.filter((m) => m.senderRole !== 'customer' && !m.isRead).length,
    unreadByWorker: messages.filter((m) => m.senderRole !== 'worker' && !m.isRead).length,
    messages,
  };
}

function mapNotificationRow(n) {
  return {
    id: n.id,
    userId: n.user_id,
    role: n.target_role,
    title: n.title,
    message: n.message,
    read: Boolean(n.is_read),
    time: n.created_at ? new Date(n.created_at).toLocaleDateString('en-IN') : 'Recently',
  };
}

function mapComplaintRow(cmp) {
  const reporterRole = cmp.reporter?.role ? ` (${cmp.reporter.role})` : '';
  const againstRole = cmp.against?.role ? ` (${cmp.against.role})` : '';
  return {
    id: cmp.id,
    reportedBy: `${cmp.reporter?.name || 'User'}${reporterRole}`,
    againstUser: `${cmp.against?.name || 'User'}${againstRole}`,
    againstUserId: cmp.against_user_id,
    subject: cmp.subject,
    description: cmp.description,
    severity: cmp.severity,
    status: cmp.status,
    createdAt: cmp.created_at ? String(cmp.created_at).slice(0, 10) : '',
    resolutionNote: cmp.resolution_note || '',
  };
}

export const supabaseDataService = {
  async fetchPublicCatalog() {
    if (!isSupabaseConfigured) {
      return { schemaReady: false };
    }

    const supabase = getSupabaseClient();

    const [catRes, workerRes, reviewRes] = await Promise.all([
      supabase.from('service_categories').select('*').order('name'),
      supabase
        .from('worker_profiles')
        .select(
          '*, profile:user_id(*), worker_skills(skill_name), worker_portfolios(id, title, caption, image_url)'
        )
        .order('featured', { ascending: false })
        .order('rating_avg', { ascending: false }),
      supabase
        .from('reviews')
        .select('*, customer:customer_id(name)')
        .order('created_at', { ascending: false }),
    ]);

    const firstError = catRes.error || workerRes.error || reviewRes.error;
    if (firstError) {
      if (isMissingSchemaError(firstError)) {
        return { schemaReady: false };
      }
      throw new Error(firstError.message || 'Failed to load public Supabase catalog.');
    }

    const categories = (catRes.data || []).map((c) => ({
      id: c.id,
      name: c.name,
      icon: c.icon,
      description: c.description,
      startingRate: c.starting_rate_inr,
      imageUrl: c.image_url,
    }));

    return {
      schemaReady: true,
      categories,
      workers: (workerRes.data || []).map(mapWorkerRow),
      reviews: (reviewRes.data || []).map(mapReviewRow),
    };
  },

  async fetchUserWorkspaceData(currentUser) {
    if (!isSupabaseConfigured || !currentUser || currentUser.isDemo) {
      return { schemaReady: false };
    }

    const supabase = getSupabaseClient();

    const [
      favRes,
      reqRes,
      convRes,
      certRes,
      cmpRes,
      notifRes,
      custRes,
      reviewedReqRes,
    ] = await Promise.all([
      currentUser.role === 'customer'
        ? supabase
            .from('favorite_workers')
            .select('worker_id')
            .eq('customer_id', currentUser.id)
        : Promise.resolve({ data: [], error: null }),
      supabase
        .from('service_requests')
        .select('*, customer:customer_id(name, phone), worker:worker_id(id, profession, profile:user_id(name))')
        .order('created_at', { ascending: false }),
      supabase
        .from('conversations')
        .select(
          '*, customer:customer_id(name), worker:worker_id(id, profession, profile:user_id(name)), messages(*)'
        )
        .order('last_message_at', { ascending: false }),
      supabase
        .from('worker_certificates')
        .select('*, worker:worker_id(id, profession, profile:user_id(name))')
        .order('submitted_at', { ascending: false }),
      supabase
        .from('complaints')
        .select('*, reporter:reported_by_id(name, role), against:against_user_id(name, role)')
        .order('created_at', { ascending: false }),
      supabase
        .from('notifications')
        .select('*')
        .order('created_at', { ascending: false }),
      currentUser.role === 'admin'
        ? supabase
            .from('profiles')
            .select('*')
            .eq('role', 'customer')
            .order('created_at', { ascending: false })
        : Promise.resolve({ data: [], error: null }),
      supabase.from('reviews').select('request_id').not('request_id', 'is', null),
    ]);

    const firstError =
      favRes.error ||
      reqRes.error ||
      convRes.error ||
      certRes.error ||
      cmpRes.error ||
      notifRes.error ||
      custRes.error;

    if (firstError) {
      if (isMissingSchemaError(firstError)) {
        return { schemaReady: false };
      }
      throw new Error(firstError.message || 'Failed to load workspace data from Supabase.');
    }

    const reviewedReqIds = new Set(
      (reviewedReqRes.data || []).map((r) => r.request_id).filter(Boolean)
    );

    const certificates = await Promise.all(
      (certRes.data || []).map(async (c) => {
        let previewUrl = c.file_url || '';
        if (previewUrl && !previewUrl.startsWith('http') && !previewUrl.startsWith('data:')) {
          const { data: signed } = await supabase.storage
            .from('certificates')
            .createSignedUrl(previewUrl, 3600);
          previewUrl = signed?.signedUrl || '';
        }
        return {
          id: c.id,
          workerId: c.worker_id,
          workerName: c.worker?.profile?.name || 'Worker',
          profession: c.worker?.profession || 'Skilled Worker',
          title: c.title,
          issuer: c.issuer,
          registrationNo: c.registration_no,
          submittedAt: c.submitted_at ? String(c.submitted_at).slice(0, 10) : '',
          status: c.status,
          previewUrl,
          storagePath: c.file_url || '',
          reviewerNote: c.reviewer_note || '',
        };
      })
    );

    return {
      schemaReady: true,
      favorites: (favRes.data || []).map((f) => f.worker_id),
      requests: (reqRes.data || []).map((r) =>
        mapRequestRow({ ...r, hasReview: reviewedReqIds.has(r.id) })
      ),
      conversations: (convRes.data || []).map(mapConversationRow),
      certificates,
      complaints: (cmpRes.data || []).map(mapComplaintRow),
      notifications: (notifRes.data || []).map(mapNotificationRow),
      customers:
        currentUser.role === 'admin'
          ? (custRes.data || []).map(mapCustomerRow)
          : [mapCustomerRow({ ...currentUser, created_at: new Date().toISOString() })],
    };
  },

  async uploadStorageFile(bucket, userId, file) {
    const supabase = getSupabaseClient();
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const path = `${userId}/${Date.now()}-${safeName}`;

    const { error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(path, file, { upsert: true });

    if (uploadError) {
      throw new Error(uploadError.message || `Failed to upload file to ${bucket}.`);
    }

    if (bucket === 'certificates') {
      const { data: signed } = await supabase.storage
        .from(bucket)
        .createSignedUrl(path, 3600);
      return { path, url: signed?.signedUrl || '' };
    }

    const { data: publicData } = supabase.storage.from(bucket).getPublicUrl(path);
    return { path, url: publicData.publicUrl };
  },

  async toggleFavorite(customerId, workerId, exists) {
    const supabase = getSupabaseClient();
    if (exists) {
      const { error } = await supabase
        .from('favorite_workers')
        .delete()
        .eq('customer_id', customerId)
        .eq('worker_id', workerId);
      if (error) throw new Error(error.message);
    } else {
      const { error } = await supabase
        .from('favorite_workers')
        .insert({ customer_id: customerId, worker_id: workerId });
      if (error) throw new Error(error.message);
    }
  },

  async createServiceRequest(formData, customer, worker) {
    const supabase = getSupabaseClient();
    const payload = {
      customer_id: customer.id,
      worker_id: worker.id,
      category: formData.category || worker.profession,
      description: formData.description.trim(),
      preferred_date: formData.preferredDate,
      preferred_time: formData.preferredTime,
      location: formData.location.trim(),
      address: formData.address.trim(),
      notes: formData.notes?.trim() || '',
      estimated_amount_inr: worker.visitChargeINR || 350,
      status: 'Pending',
    };

    const { data, error } = await supabase
      .from('service_requests')
      .insert(payload)
      .select('*, customer:customer_id(name, phone), worker:worker_id(id, profession, profile:user_id(name))')
      .single();

    if (error) throw new Error(error.message);
    return mapRequestRow({ ...data, hasReview: false });
  },

  async updateRequestStatus(requestId, nextStatus) {
    const supabase = getSupabaseClient();
    const { error } = await supabase
      .from('service_requests')
      .update({ status: nextStatus })
      .eq('id', requestId);
    if (error) throw new Error(error.message);
  },

  async submitReview({ workerId, customer, requestId, rating, comment }) {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('reviews')
      .insert({
        worker_id: workerId,
        customer_id: customer.id,
        request_id: requestId || null,
        rating: Number(rating),
        comment: comment.trim(),
      })
      .select('*, customer:customer_id(name)')
      .single();

    if (error) throw new Error(error.message);
    return mapReviewRow(data);
  },

  async ensureConversation(customer, worker) {
    const supabase = getSupabaseClient();
    const { data: existing, error: fetchError } = await supabase
      .from('conversations')
      .select(
        '*, customer:customer_id(name), worker:worker_id(id, profession, profile:user_id(name)), messages(*)'
      )
      .eq('customer_id', customer.id)
      .eq('worker_id', worker.id)
      .maybeSingle();

    if (fetchError) throw new Error(fetchError.message);
    if (existing) return mapConversationRow(existing);

    const { data: inserted, error: insertError } = await supabase
      .from('conversations')
      .insert({ customer_id: customer.id, worker_id: worker.id })
      .select(
        '*, customer:customer_id(name), worker:worker_id(id, profession, profile:user_id(name)), messages(*)'
      )
      .single();

    if (insertError) throw new Error(insertError.message);
    return mapConversationRow(inserted);
  },

  async sendMessage({ conversationId, senderId, senderRole, text }) {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('messages')
      .insert({
        conversation_id: conversationId,
        sender_id: senderId,
        sender_role: senderRole,
        body: text.trim(),
      })
      .select('*')
      .single();

    if (error) throw new Error(error.message);
    return mapMessageRow(data);
  },

  async markConversationRead(conversationId, currentUserId) {
    const supabase = getSupabaseClient();
    const { error } = await supabase
      .from('messages')
      .update({ is_read: true })
      .eq('conversation_id', conversationId)
      .neq('sender_id', currentUserId)
      .eq('is_read', false);
    if (error) throw new Error(error.message);
  },

  async updateWorkerProfile(workerId, userId, updates) {
    const supabase = getSupabaseClient();

    const profileUpdates = {};
    if (updates.name !== undefined) profileUpdates.name = updates.name;
    if (updates.phone !== undefined) profileUpdates.phone = updates.phone;
    if (updates.state !== undefined) profileUpdates.state = updates.state;
    if (updates.district !== undefined) profileUpdates.district = updates.district;
    if (updates.city !== undefined) profileUpdates.city = updates.city;
    if (updates.village !== undefined) profileUpdates.village = updates.village;
    if (updates.avatarUrl !== undefined) profileUpdates.avatar_url = updates.avatarUrl;

    if (Object.keys(profileUpdates).length > 0) {
      const { error } = await supabase
        .from('profiles')
        .update(profileUpdates)
        .eq('id', userId);
      if (error) throw new Error(error.message);
    }

    const wpUpdates = {};
    if (updates.profession !== undefined) wpUpdates.profession = updates.profession;
    if (updates.experienceYears !== undefined) {
      wpUpdates.experience_years = Number(updates.experienceYears);
    }
    if (updates.visitChargeINR !== undefined) {
      wpUpdates.visit_charge_inr = Number(updates.visitChargeINR);
    }
    if (updates.hourlyRateINR !== undefined) {
      wpUpdates.hourly_rate_inr = Number(updates.hourlyRateINR);
    }
    if (updates.availability !== undefined) wpUpdates.availability = updates.availability;
    if (updates.bio !== undefined) wpUpdates.bio = updates.bio;
    if (updates.workingHours !== undefined) wpUpdates.working_hours = updates.workingHours;
    if (updates.languages !== undefined) wpUpdates.languages = updates.languages;

    if (Object.keys(wpUpdates).length > 0) {
      const { error } = await supabase
        .from('worker_profiles')
        .update(wpUpdates)
        .eq('id', workerId);
      if (error) throw new Error(error.message);
    }

    if (Array.isArray(updates.skills)) {
      const { error: delErr } = await supabase
        .from('worker_skills')
        .delete()
        .eq('worker_id', workerId);
      if (delErr) throw new Error(delErr.message);

      const cleanSkills = [...new Set(updates.skills.map((s) => s.trim()).filter(Boolean))];
      if (cleanSkills.length > 0) {
        const { error: insErr } = await supabase.from('worker_skills').insert(
          cleanSkills.map((skill_name) => ({ worker_id: workerId, skill_name }))
        );
        if (insErr) throw new Error(insErr.message);
      }
    }
  },

  async addPortfolioItem(workerId, item) {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('worker_portfolios')
      .insert({
        worker_id: workerId,
        title: item.title,
        caption: item.caption || '',
        image_url: item.imageUrl,
      })
      .select('id, title, caption, image_url')
      .single();

    if (error) throw new Error(error.message);
    return {
      id: data.id,
      title: data.title,
      caption: data.caption || '',
      imageUrl: data.image_url,
    };
  },

  async deletePortfolioItem(itemId) {
    const supabase = getSupabaseClient();
    const { error } = await supabase
      .from('worker_portfolios')
      .delete()
      .eq('id', itemId);
    if (error) throw new Error(error.message);
  },

  async submitWorkerCertificate(workerId, certPayload) {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('worker_certificates')
      .insert({
        worker_id: workerId,
        title: certPayload.title.trim(),
        issuer: certPayload.issuer.trim(),
        registration_no: certPayload.registrationNo?.trim() || '',
        file_url: certPayload.storagePath || certPayload.previewUrl || '',
        status: 'Pending',
      })
      .select('*, worker:worker_id(id, profession, profile:user_id(name))')
      .single();

    if (error) throw new Error(error.message);

    return {
      id: data.id,
      workerId: data.worker_id,
      workerName: data.worker?.profile?.name || 'Worker',
      profession: data.worker?.profession || 'Skilled Worker',
      title: data.title,
      issuer: data.issuer,
      registrationNo: data.registration_no,
      submittedAt: data.submitted_at ? String(data.submitted_at).slice(0, 10) : '',
      status: data.status,
      previewUrl: certPayload.previewUrl || '',
      storagePath: data.file_url || '',
      reviewerNote: data.reviewer_note || '',
    };
  },

  async updateCustomerProfile(customerId, updates) {
    const supabase = getSupabaseClient();
    const { error } = await supabase
      .from('profiles')
      .update({
        name: updates.name,
        phone: updates.phone,
        state: updates.state,
        district: updates.district,
        city: updates.city,
        village: updates.village,
        address: updates.address,
      })
      .eq('id', customerId);
    if (error) throw new Error(error.message);
  },

  async reviewCertificate(certId, adminId, decision, note = '') {
    const supabase = getSupabaseClient();
    const { error } = await supabase
      .from('worker_certificates')
      .update({
        status: decision,
        reviewer_note: note,
        reviewed_by: adminId,
        reviewed_at: new Date().toISOString(),
      })
      .eq('id', certId);
    if (error) throw new Error(error.message);
  },

  async toggleUserSuspension(userId, nextSuspended) {
    const supabase = getSupabaseClient();
    const { error } = await supabase
      .from('profiles')
      .update({ suspended: nextSuspended })
      .eq('id', userId);
    if (error) throw new Error(error.message);
  },

  async updateComplaintStatus(complaintId, status, resolutionNote = '') {
    const supabase = getSupabaseClient();
    const { error } = await supabase
      .from('complaints')
      .update({ status, resolution_note: resolutionNote })
      .eq('id', complaintId);
    if (error) throw new Error(error.message);
  },

  async markNotificationRead(notifId) {
    const supabase = getSupabaseClient();
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', notifId);
    if (error) throw new Error(error.message);
  },

  async markAllNotificationsRead(userId) {
    const supabase = getSupabaseClient();
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', userId)
      .eq('is_read', false);
    if (error) throw new Error(error.message);
  },
};
