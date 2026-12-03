import { useCallback, useEffect, useRef, useState } from 'react';
import { AppDataContext } from './contexts';
import { SERVICE_CATEGORIES } from '../data/categories';
import { INITIAL_WORKERS } from '../data/workers';
import { INITIAL_CUSTOMERS } from '../data/users';
import {
  INITIAL_CERTIFICATES,
  INITIAL_COMPLAINTS,
  INITIAL_CONVERSATIONS,
  INITIAL_NOTIFICATIONS,
  INITIAL_REVIEWS,
  INITIAL_SERVICE_REQUESTS,
} from '../data/requestsAndActivity';
import { requestService } from '../services/requestService';
import { messagingService } from '../services/messagingService';
import { supabaseDataService } from '../services/supabaseDataService';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const STORAGE_KEY = 'workbridge_demo_store_v1';

function getDemoStoreDefaults() {
  return {
    categories: SERVICE_CATEGORIES,
    workers: INITIAL_WORKERS,
    customers: INITIAL_CUSTOMERS,
    requests: INITIAL_SERVICE_REQUESTS,
    reviews: INITIAL_REVIEWS,
    conversations: INITIAL_CONVERSATIONS,
    certificates: INITIAL_CERTIFICATES,
    complaints: INITIAL_COMPLAINTS,
    notifications: INITIAL_NOTIFICATIONS,
    favorites: ['worker-1', 'worker-3'],
  };
}

function getInitialStore() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return { ...getDemoStoreDefaults(), ...JSON.parse(saved) };
    }
  } catch {
    // Ignore storage read errors and fall back to default demo data
  }
  return getDemoStoreDefaults();
}

/**
 * Central Data Provider (Supabase PostgreSQL + Storage + Realtime,
 * with graceful fallback to Demo Store when DB tables aren't created yet
 * or when browsing in Quick Demo mode).
 */
export function AppDataProvider({ children }) {
  const [store, setStore] = useState(getInitialStore);
  const [toast, setToast] = useState(null);
  const [schemaReady, setSchemaReady] = useState(false);
  const [activeUser, setActiveUser] = useState(null);
  const activeUserRef = useRef(null);

  const activeUserId = activeUser?.id || null;
  const isLiveSupabaseMode =
    isSupabaseConfigured && schemaReady && activeUser && !activeUser.isDemo;

  const showToast = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
  }, []);

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3800);
    return () => clearTimeout(timer);
  }, [toast]);

  // Persist demo store only when not running live Supabase workspace data
  useEffect(() => {
    if (isLiveSupabaseMode) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      // Ignore quota errors
    }
  }, [store, isLiveSupabaseMode]);

  const loadLiveCatalogAndUser = useCallback(async (user) => {
    if (!isSupabaseConfigured) return;

    try {
      const publicData = await supabaseDataService.fetchPublicCatalog();
      if (!publicData.schemaReady) {
        setSchemaReady(false);
        return;
      }

      setSchemaReady(true);

      if (user && !user.isDemo) {
        const userData = await supabaseDataService.fetchUserWorkspaceData(user);
        setStore((prev) => ({
          ...prev,
          categories:
            publicData.categories.length > 0 ? publicData.categories : SERVICE_CATEGORIES,
          workers: publicData.workers,
          reviews: publicData.reviews,
          ...(userData.schemaReady
            ? {
                favorites: userData.favorites,
                requests: userData.requests,
                conversations: userData.conversations,
                certificates: userData.certificates,
                complaints: userData.complaints,
                notifications: userData.notifications,
                customers: userData.customers,
              }
            : {}),
        }));
      } else if (user?.isDemo) {
        setStore(getInitialStore());
      } else {
        setStore((prev) => ({
          ...prev,
          categories:
            publicData.categories.length > 0 ? publicData.categories : SERVICE_CATEGORIES,
          workers: publicData.workers.length > 0 ? publicData.workers : prev.workers,
          reviews: publicData.reviews.length > 0 ? publicData.reviews : prev.reviews,
        }));
      }
    } catch {
      // Keep current state safely on transient network failure
    }
  }, []);

  // Load public Supabase catalog on initial mount
  useEffect(() => {
    loadLiveCatalogAndUser(activeUserRef.current);
  }, [loadLiveCatalogAndUser]);

  // Called by AuthContext whenever authenticated user changes
  const syncAuthenticatedUser = useCallback(
    (user) => {
      activeUserRef.current = user || null;
      setActiveUser(user || null);

      if (user?.isDemo) {
        setStore(getInitialStore());
        return;
      }

      loadLiveCatalogAndUser(user || null);
    },
    [loadLiveCatalogAndUser]
  );

  // Real-time subscriptions for messages, requests, and notifications
  useEffect(() => {
    if (!isLiveSupabaseMode || !supabase) return undefined;

    const channel = supabase
      .channel(`workbridge-live-${activeUser.id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'messages' },
        () => {
          loadLiveCatalogAndUser(activeUserRef.current);
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'service_requests' },
        () => {
          loadLiveCatalogAndUser(activeUserRef.current);
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'notifications' },
        () => {
          loadLiveCatalogAndUser(activeUserRef.current);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [isLiveSupabaseMode, activeUser?.id, loadLiveCatalogAndUser]);

  const toggleFavorite = useCallback(
    async (workerId) => {
      const exists = store.favorites.includes(workerId);

      setStore((prev) => ({
        ...prev,
        favorites: exists
          ? prev.favorites.filter((id) => id !== workerId)
          : [...prev.favorites, workerId],
      }));

      if (isLiveSupabaseMode && activeUserId) {
        try {
          await supabaseDataService.toggleFavorite(activeUserId, workerId, exists);
        } catch (err) {
          showToast(err.message || 'Could not update favorite.', 'error');
        }
      }
    },
    [store.favorites, isLiveSupabaseMode, activeUserId, showToast]
  );

  const registerWorkerProfile = useCallback((workerProfile) => {
    setStore((prev) => ({
      ...prev,
      workers: [workerProfile, ...prev.workers],
    }));
  }, []);

  const registerCustomerProfile = useCallback((customerProfile) => {
    setStore((prev) => ({
      ...prev,
      customers: [customerProfile, ...prev.customers],
    }));
  }, []);

  const createServiceRequest = useCallback(
    async (formData, customer, worker) => {
      if (isLiveSupabaseMode && customer) {
        try {
          const created = await supabaseDataService.createServiceRequest(
            formData,
            customer,
            worker
          );
          setStore((prev) => ({
            ...prev,
            requests: [created, ...prev.requests],
          }));
          showToast(`Service request sent to ${worker.name}!`, 'success');
          return created;
        } catch (err) {
          showToast(err.message || 'Could not create service request.', 'error');
          return null;
        }
      }

      const newReq = requestService.createRequestPayload(formData, customer, worker);
      setStore((prev) => ({
        ...prev,
        requests: [newReq, ...prev.requests],
        notifications: [
          {
            id: `notif-${Date.now()}`,
            role: 'worker',
            title: `New ${newReq.category} Request`,
            message: `${newReq.customerName} requested work on ${newReq.preferredDate}.`,
            time: 'Just now',
            read: false,
          },
          ...prev.notifications,
        ],
      }));
      showToast(`Service request ${newReq.id} created (demo mode).`, 'success');
      return newReq;
    },
    [isLiveSupabaseMode, showToast]
  );

  const updateRequestStatus = useCallback(
    async (requestId, nextStatus) => {
      if (isLiveSupabaseMode) {
        try {
          await supabaseDataService.updateRequestStatus(requestId, nextStatus);
        } catch (err) {
          showToast(err.message || 'Could not update request status.', 'error');
          return;
        }
      }

      setStore((prev) => {
        const requests = prev.requests.map((r) =>
          r.id === requestId ? { ...r, status: nextStatus } : r
        );
        const target = prev.requests.find((r) => r.id === requestId);
        let workers = prev.workers;
        if (nextStatus === 'Completed' && target) {
          workers = prev.workers.map((w) =>
            w.id === target.workerId
              ? { ...w, completedJobs: (w.completedJobs || 0) + 1 }
              : w
          );
        }
        return { ...prev, requests, workers };
      });
      showToast(`Request marked as ${nextStatus}.`, 'success');
    },
    [isLiveSupabaseMode, showToast]
  );

  const submitReview = useCallback(
    async ({ workerId, customer, requestId, rating, comment }) => {
      let review;
      if (isLiveSupabaseMode) {
        try {
          review = await supabaseDataService.submitReview({
            workerId,
            customer,
            requestId,
            rating,
            comment,
          });
        } catch (err) {
          showToast(err.message || 'Could not submit review.', 'error');
          return null;
        }
      } else {
        review = requestService.createReviewPayload({
          workerId,
          customer,
          requestId,
          rating,
          comment,
        });
      }

      setStore((prev) => {
        const reviews = [review, ...prev.reviews];
        const workerReviews = reviews.filter((r) => r.workerId === workerId);
        const avg =
          workerReviews.reduce((sum, r) => sum + r.rating, 0) /
          (workerReviews.length || 1);

        const workers = prev.workers.map((w) =>
          w.id === workerId
            ? {
                ...w,
                rating: Number(avg.toFixed(1)),
                reviewCount: (w.reviewCount || 0) + 1,
              }
            : w
        );

        const requests = requestId
          ? prev.requests.map((r) =>
              r.id === requestId ? { ...r, hasReview: true } : r
            )
          : prev.requests;

        return { ...prev, reviews, workers, requests };
      });

      showToast('Thank you! Your review has been published.', 'success');
      return review;
    },
    [isLiveSupabaseMode, showToast]
  );

  const ensureConversation = useCallback(
    async (customer, worker) => {
      if (isLiveSupabaseMode) {
        try {
          const conv = await supabaseDataService.ensureConversation(customer, worker);
          setStore((prev) => {
            const exists = prev.conversations.some((c) => c.id === conv.id);
            return exists
              ? prev
              : { ...prev, conversations: [conv, ...prev.conversations] };
          });
          return conv.id;
        } catch (err) {
          showToast(err.message || 'Could not start conversation.', 'error');
          return null;
        }
      }

      let targetConvId = null;
      setStore((prev) => {
        const existing = prev.conversations.find(
          (c) => c.customerId === customer.id && c.workerId === worker.id
        );
        if (existing) {
          targetConvId = existing.id;
          return prev;
        }
        const newConv = {
          id: `conv-${Date.now()}`,
          customerId: customer.id,
          customerName: customer.name,
          workerId: worker.id,
          workerName: worker.name,
          workerProfession: worker.profession,
          unreadByCustomer: 0,
          unreadByWorker: 0,
          messages: [],
        };
        targetConvId = newConv.id;
        return { ...prev, conversations: [newConv, ...prev.conversations] };
      });
      return targetConvId;
    },
    [isLiveSupabaseMode, showToast]
  );

  const sendMessage = useCallback(
    async (conversationId, senderId, senderRole, text) => {
      if (!text.trim()) return;

      let msg;
      if (isLiveSupabaseMode) {
        try {
          msg = await supabaseDataService.sendMessage({
            conversationId,
            senderId,
            senderRole,
            text,
          });
        } catch (err) {
          showToast(err.message || 'Could not send message.', 'error');
          return;
        }
      } else {
        msg = messagingService.createMessage({ senderId, senderRole, text });
      }

      setStore((prev) => ({
        ...prev,
        conversations: prev.conversations.map((conv) => {
          if (conv.id !== conversationId) return conv;
          const alreadyPresent = conv.messages.some((m) => m.id === msg.id);
          if (alreadyPresent) return conv;
          return {
            ...conv,
            messages: [...conv.messages, msg],
            unreadByCustomer:
              senderRole === 'worker' ? conv.unreadByCustomer + 1 : 0,
            unreadByWorker:
              senderRole === 'customer' ? conv.unreadByWorker + 1 : 0,
          };
        }),
      }));
    },
    [isLiveSupabaseMode, showToast]
  );

  const markConversationRead = useCallback(
    async (conversationId, role) => {
      if (isLiveSupabaseMode && activeUserId) {
        try {
          await supabaseDataService.markConversationRead(
            conversationId,
            activeUserId
          );
        } catch {
          // Non-critical
        }
      }

      setStore((prev) => ({
        ...prev,
        conversations: prev.conversations.map((conv) => {
          if (conv.id !== conversationId) return conv;
          return {
            ...conv,
            unreadByCustomer: role === 'customer' ? 0 : conv.unreadByCustomer,
            unreadByWorker: role === 'worker' ? 0 : conv.unreadByWorker,
          };
        }),
      }));
    },
    [isLiveSupabaseMode, activeUserId]
  );

  const uploadFile = useCallback(
    async (bucket, file) => {
      if (!isLiveSupabaseMode || !activeUserId) return null;
      return supabaseDataService.uploadStorageFile(bucket, activeUserId, file);
    },
    [isLiveSupabaseMode, activeUserId]
  );

  const updateWorkerProfile = useCallback(
    async (workerId, updates) => {
      if (isLiveSupabaseMode && activeUserId) {
        try {
          await supabaseDataService.updateWorkerProfile(
            workerId,
            activeUserId,
            updates
          );
        } catch (err) {
          showToast(err.message || 'Could not save worker profile.', 'error');
          return;
        }
      }

      setStore((prev) => ({
        ...prev,
        workers: prev.workers.map((w) =>
          w.id === workerId ? { ...w, ...updates } : w
        ),
      }));
      showToast(
        isLiveSupabaseMode
          ? 'Worker profile saved to Supabase!'
          : 'Worker profile updated in local demo state.',
        'success'
      );
    },
    [isLiveSupabaseMode, activeUserId, showToast]
  );

  const addPortfolioItem = useCallback(
    async (workerId, item) => {
      let savedItem = { ...item, id: `port-${Date.now()}` };
      if (isLiveSupabaseMode) {
        try {
          savedItem = await supabaseDataService.addPortfolioItem(workerId, item);
        } catch (err) {
          showToast(err.message || 'Could not add portfolio project.', 'error');
          return null;
        }
      }

      setStore((prev) => ({
        ...prev,
        workers: prev.workers.map((w) =>
          w.id === workerId
            ? { ...w, portfolio: [savedItem, ...(w.portfolio || [])] }
            : w
        ),
      }));
      showToast('Portfolio project added!', 'success');
      return savedItem;
    },
    [isLiveSupabaseMode, showToast]
  );

  const deletePortfolioItem = useCallback(
    async (workerId, itemId) => {
      if (isLiveSupabaseMode) {
        try {
          await supabaseDataService.deletePortfolioItem(itemId);
        } catch (err) {
          showToast(err.message || 'Could not delete portfolio project.', 'error');
          return;
        }
      }

      setStore((prev) => ({
        ...prev,
        workers: prev.workers.map((w) =>
          w.id === workerId
            ? {
                ...w,
                portfolio: (w.portfolio || []).filter((item) => item.id !== itemId),
              }
            : w
        ),
      }));
      showToast('Portfolio project removed.', 'info');
    },
    [isLiveSupabaseMode, showToast]
  );

  const submitWorkerCertificate = useCallback(
    async (worker, certPayload) => {
      if (isLiveSupabaseMode) {
        try {
          const savedCert = await supabaseDataService.submitWorkerCertificate(
            worker.id,
            certPayload
          );
          setStore((prev) => ({
            ...prev,
            certificates: [savedCert, ...prev.certificates],
            workers: prev.workers.map((w) =>
              w.id === worker.id
                ? {
                    ...w,
                    certificateStatus: 'Pending',
                    certificateTitle: savedCert.title,
                    certificateId: savedCert.id,
                  }
                : w
            ),
          }));
          showToast(
            'Certificate uploaded and submitted for Admin verification!',
            'success'
          );
          return;
        } catch (err) {
          showToast(err.message || 'Could not submit certificate.', 'error');
          return;
        }
      }

      setStore((prev) => {
        const existingIdx = prev.certificates.findIndex(
          (c) => c.workerId === worker.id
        );
        const certObj = {
          id: existingIdx >= 0 ? prev.certificates[existingIdx].id : `cert-${Date.now()}`,
          workerId: worker.id,
          workerName: worker.name,
          profession: worker.profession,
          title: certPayload.title,
          issuer: certPayload.issuer,
          registrationNo: certPayload.registrationNo,
          submittedAt: new Date().toISOString().slice(0, 10),
          status: 'Pending',
          previewUrl: certPayload.previewUrl || '',
          reviewerNote: '',
        };
        const certificates =
          existingIdx >= 0
            ? prev.certificates.map((c, i) => (i === existingIdx ? certObj : c))
            : [certObj, ...prev.certificates];

        const workers = prev.workers.map((w) =>
          w.id === worker.id
            ? {
                ...w,
                certificateStatus: 'Pending',
                certificateTitle: certPayload.title,
                certificateId: certObj.id,
              }
            : w
        );

        return { ...prev, certificates, workers };
      });
      showToast(
        'Certificate preview saved locally and queued for simulated Admin review.',
        'success'
      );
    },
    [isLiveSupabaseMode, showToast]
  );

  const updateCustomerProfile = useCallback(
    async (customerId, updates) => {
      if (isLiveSupabaseMode) {
        try {
          await supabaseDataService.updateCustomerProfile(customerId, updates);
        } catch (err) {
          showToast(err.message || 'Could not save customer profile.', 'error');
          return;
        }
      }

      setStore((prev) => ({
        ...prev,
        customers: prev.customers.map((c) =>
          c.id === customerId ? { ...c, ...updates } : c
        ),
      }));
      showToast(
        isLiveSupabaseMode
          ? 'Profile settings saved to Supabase!'
          : 'Customer settings updated in local demo state.',
        'success'
      );
    },
    [isLiveSupabaseMode, showToast]
  );

  const reviewCertificate = useCallback(
    async (certId, decision, note = '') => {
      if (isLiveSupabaseMode && activeUserId) {
        try {
          await supabaseDataService.reviewCertificate(
            certId,
            activeUserId,
            decision,
            note
          );
        } catch (err) {
          showToast(err.message || 'Could not update certificate decision.', 'error');
          return;
        }
      }

      setStore((prev) => {
        const target = prev.certificates.find((c) => c.id === certId);
        const certificates = prev.certificates.map((c) =>
          c.id === certId
            ? { ...c, status: decision, reviewerNote: note || c.reviewerNote }
            : c
        );
        const workers = target
          ? prev.workers.map((w) =>
              w.id === target.workerId ? { ...w, certificateStatus: decision } : w
            )
          : prev.workers;
        return { ...prev, certificates, workers };
      });
      showToast(`Certificate marked ${decision}.`, 'info');
    },
    [isLiveSupabaseMode, activeUserId, showToast]
  );

  const toggleUserSuspension = useCallback(
    async (userType, id) => {
      if (isLiveSupabaseMode) {
        const target =
          userType === 'worker'
            ? store.workers.find((w) => w.id === id)
            : store.customers.find((c) => c.id === id);
        const targetProfileId = userType === 'worker' ? target?.userId : target?.id;
        if (targetProfileId) {
          try {
            await supabaseDataService.toggleUserSuspension(
              targetProfileId,
              !target?.suspended
            );
          } catch (err) {
            showToast(err.message || 'Could not update suspension status.', 'error');
            return;
          }
        }
      }

      setStore((prev) => {
        if (userType === 'worker') {
          return {
            ...prev,
            workers: prev.workers.map((w) =>
              w.id === id ? { ...w, suspended: !w.suspended } : w
            ),
          };
        }
        return {
          ...prev,
          customers: prev.customers.map((c) =>
            c.id === id ? { ...c, suspended: !c.suspended } : c
          ),
        };
      });
      showToast('User account status updated.', 'info');
    },
    [isLiveSupabaseMode, store.workers, store.customers, showToast]
  );

  const updateComplaintStatus = useCallback(
    async (complaintId, status, resolutionNote = '') => {
      if (isLiveSupabaseMode) {
        try {
          await supabaseDataService.updateComplaintStatus(
            complaintId,
            status,
            resolutionNote
          );
        } catch (err) {
          showToast(err.message || 'Could not update complaint status.', 'error');
          return;
        }
      }

      setStore((prev) => ({
        ...prev,
        complaints: prev.complaints.map((cmp) =>
          cmp.id === complaintId
            ? {
                ...cmp,
                status,
                resolutionNote: resolutionNote || cmp.resolutionNote,
              }
            : cmp
        ),
      }));
      showToast(`Complaint updated to ${status}.`, 'info');
    },
    [isLiveSupabaseMode, showToast]
  );

  const markNotificationRead = useCallback(
    async (notifId) => {
      if (isLiveSupabaseMode) {
        try {
          await supabaseDataService.markNotificationRead(notifId);
        } catch {
          // Non-critical
        }
      }
      setStore((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) =>
          n.id === notifId ? { ...n, read: true } : n
        ),
      }));
    },
    [isLiveSupabaseMode]
  );

  const markAllNotificationsRead = useCallback(
    async (role) => {
      if (isLiveSupabaseMode && activeUserId) {
        try {
          await supabaseDataService.markAllNotificationsRead(activeUserId);
        } catch {
          // Non-critical
        }
      }
      setStore((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) =>
          n.role === role ? { ...n, read: true } : n
        ),
      }));
    },
    [isLiveSupabaseMode, activeUserId]
  );

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setStore(getDemoStoreDefaults());
    showToast('Demo data restored to defaults.', 'info');
  }, [showToast]);

  return (
    <AppDataContext.Provider
      value={{
        ...store,
        schemaReady,
        isLiveSupabaseMode,
        toast,
        showToast,
        dismissToast,
        syncAuthenticatedUser,
        toggleFavorite,
        registerWorkerProfile,
        registerCustomerProfile,
        createServiceRequest,
        updateRequestStatus,
        submitReview,
        ensureConversation,
        sendMessage,
        markConversationRead,
        uploadFile,
        updateWorkerProfile,
        addPortfolioItem,
        deletePortfolioItem,
        submitWorkerCertificate,
        updateCustomerProfile,
        reviewCertificate,
        toggleUserSuspension,
        updateComplaintStatus,
        markNotificationRead,
        markAllNotificationsRead,
        resetDemoData,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
}
