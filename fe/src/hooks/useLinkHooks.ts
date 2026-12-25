import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { getErrorMessage } from '../configs/axios';
import { linkService } from '../servers/linkService';

export const LINK_QUERY_KEYS = {
  myLinks: ['links', 'mine'] as const,
};

export const usePreviewLinkMutation = () => {
  return useMutation({
    mutationFn: (url: string) => linkService.previewLink(url),
    onError: (err) => {
      toast.error(getErrorMessage(err, 'Không thể kiểm tra thông tin sản phẩm'));
    },
  });
};

export const useConvertLinkMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (url: string) => linkService.convertLink(url),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: LINK_QUERY_KEYS.myLinks });
      toast.success('Đã lấy thông tin & link hoàn tiền!');
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, 'Không thể chuyển đổi link sản phẩm'));
    },
  });
};

export const useMyLinksQuery = (enabled: boolean, limit = 6) => {
  return useQuery({
    queryKey: [...LINK_QUERY_KEYS.myLinks, limit],
    queryFn: () => linkService.getMyLinks(limit),
    enabled,
    select: (res) => res.data.links,
  });
};
