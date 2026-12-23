import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/useToast';

interface Printer {
  id: string;
  name: string;
  status: 'connected' | 'disconnected' | 'printing';
  connectionType: 'USB' | 'Wi-Fi' | 'Bluetooth' | 'LAN';
  category: 'industrial' | 'desktop' | 'retail'; // Phân loại máy in
}

interface UsbPrinterDevice {
  deviceId: number;
  productName?: string;
  manufacturerName?: string;
}

type NavigatorWithUsb = Navigator & {
  usb?: {
    getDevices(): Promise<UsbPrinterDevice[]>;
  };
};

export const PrinterIntegration = () => {
  const [printers, setPrinters] = useState<Printer[]>([
    // Máy in công nghiệp
    { id: 'xp350b', name: 'Xprinter XP-350B', status: 'disconnected', connectionType: 'USB', category: 'industrial' },
    { id: 'g500', name: 'Godex G500', status: 'disconnected', connectionType: 'LAN', category: 'industrial' },
    { id: 'te200', name: 'TSC TE200', status: 'disconnected', connectionType: 'USB', category: 'industrial' },
    { id: 'zebra_zt410', name: 'Zebra ZT410', status: 'disconnected', connectionType: 'LAN', category: 'industrial' },
    // Máy in phổ thông cho văn phòng
    { id: 'brother_ql800', name: 'Brother QL-800', status: 'disconnected', connectionType: 'USB', category: 'desktop' },
    { id: 'hp_laserjet', name: 'HP LaserJet Pro', status: 'disconnected', connectionType: 'Wi-Fi', category: 'desktop' },
    { id: 'canon_mf', name: 'Canon MF644Cdw', status: 'disconnected', connectionType: 'LAN', category: 'desktop' },
    // Máy in cho doanh nghiệp bán lẻ
    { id: 'epson_tm_t88v', name: 'Epson TM-T88V', status: 'disconnected', connectionType: 'USB', category: 'retail' },
    { id: 'star_tsp143', name: 'Star TSP143', status: 'disconnected', connectionType: 'USB', category: 'retail' },
    { id: 'zebra_gc420', name: 'Zebra GC420', status: 'disconnected', connectionType: 'USB', category: 'retail' },
    { id: 'hprt_hr2', name: 'HPRT HR2', status: 'disconnected', connectionType: 'USB', category: 'retail' },
  ]);
  const [selectedPrinter, setSelectedPrinter] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [isPrinting, setIsPrinting] = useState(false);
  const [filterCategory, setFilterCategory] = useState<'all' | 'industrial' | 'desktop' | 'retail'>('all');
  
  const { success, error } = useToast(); // Sử dụng destructuring để lấy các hàm từ hook

  // Lọc danh sách máy in theo loại
  const filteredPrinters = filterCategory === 'all' 
    ? printers 
    : printers.filter(printer => printer.category === filterCategory);

  // Simulate fetching printers (in real app, this would be from USB or network)
  useEffect(() => {
    const fetchPrinters = async () => {
      try {
        const usb = (navigator as NavigatorWithUsb).usb;
        if (!usb) {
          return;
        }

        // Example: List connected USB printers via WebUSB
        const devices = await usb.getDevices();
        const printerList = devices
          .filter(device => device.productName?.includes('Printer') || device.manufacturerName?.includes('Zebra'))
          .map((device): Printer => ({
            id: String(device.deviceId),
            name: device.productName || device.manufacturerName || 'Unknown Printer',
            status: 'connected',
            connectionType: 'USB',
            category: 'industrial', // Mặc định là công nghiệp nếu không xác định được loại
          }));
        
        // Update any detected printers to connected status
        if (printerList.length > 0) {
          setPrinters(prev => {
            return prev.map((p): Printer => {
              const detected = printerList.find(detectedP => 
                detectedP.name === p.name
              );
              return detected ? { ...p, status: 'connected' as const } : p;
            }).concat(
              // Add any new printers that weren't in our list before
              printerList.filter(newP => 
                !prev.some(existingP => existingP.name === newP.name)
              )
            );
          });
        }
      } catch (err) {
        console.error('Failed to get USB devices:', err);
        // Continue with default printer list if WebUSB fails
      }
    };

    fetchPrinters();
  }, []);

  const handleConnect = async (printerId: string) => {
    setIsConnecting(true);
    setConnectionError(null);

    try {
      // Simulate connection logic
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Update printer status to connected
      setPrinters(prev => 
        prev.map(p => 
          p.id === printerId ? { ...p, status: 'connected' } : p
        )
      );
      
      setSelectedPrinter(printerId);
      setIsConnecting(false);
      success('Kết nối máy in thành công!');
    } catch (err) {
      error('Không thể kết nối đến máy in');
      setIsConnecting(false);
    }
  };

  const handlePrint = async () => {
    if (!selectedPrinter) {
      error('Vui lòng chọn máy in trước khi in');
      return;
    }

    setIsPrinting(true);
    setConnectionError(null);

    try {
      // Verify printer is still connected before printing
      const printer = printers.find(p => p.id === selectedPrinter);
      if (!printer || printer.status !== 'connected') {
        throw new Error('Máy in đã ngắt kết nối');
      }

      // Update printer status to printing
      setPrinters(prev => 
        prev.map(p => 
          p.id === selectedPrinter ? { ...p, status: 'printing' } : p
        )
      );

      // Simulate printing process
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Success
      success('In thành công!');
    } catch (err: any) {
      const errorMessage = err.message || 'Lỗi khi in: không thể gửi dữ liệu đến máy in';
      error(errorMessage);
    } finally {
      // Reset printer status to connected after printing
      setPrinters(prev => 
        prev.map(p => 
          p.id === selectedPrinter && p.status === 'printing' ? { ...p, status: 'connected' } : p
        )
      );
      setIsPrinting(false);
    }
  };

  const getConnectionTypeIcon = (type: string) => {
    switch(type) {
      case 'USB': return '🔌';
      case 'Wi-Fi': return '📶';
      case 'Bluetooth': return '📡';
      case 'LAN': return '🌐';
      default: return '❓';
    }
  };

  const getCategoryLabel = (category: string) => {
    switch(category) {
      case 'industrial': return 'Công nghiệp';
      case 'desktop': return 'Văn phòng';
      case 'retail': return 'Bán lẻ';
      default: return 'Khác';
    }
  };

  const getCategoryColor = (category: string) => {
    switch(category) {
      case 'industrial': return 'bg-blue-100 text-blue-800';
      case 'desktop': return 'bg-purple-100 text-purple-800';
      case 'retail': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold mb-4">Tích Hợp Máy In</h3>

      {connectionError && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded text-sm">
          {connectionError}
        </div>
      )}

      {/* Bộ lọc loại máy in */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">Lọc theo loại máy in:</label>
        <div className="flex space-x-2">
          <button
            onClick={() => setFilterCategory('all')}
            className={`px-3 py-1.5 text-sm rounded ${
              filterCategory === 'all' 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Tất cả
          </button>
          <button
            onClick={() => setFilterCategory('industrial')}
            className={`px-3 py-1.5 text-sm rounded ${
              filterCategory === 'industrial' 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Công nghiệp
          </button>
          <button
            onClick={() => setFilterCategory('desktop')}
            className={`px-3 py-1.5 text-sm rounded ${
              filterCategory === 'desktop' 
                ? 'bg-purple-600 text-white' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Văn phòng
          </button>
          <button
            onClick={() => setFilterCategory('retail')}
            className={`px-3 py-1.5 text-sm rounded ${
              filterCategory === 'retail' 
                ? 'bg-green-600 text-white' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Bán lẻ
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {filteredPrinters.length === 0 ? (
          <p className="text-gray-500">Không tìm thấy máy in phù hợp.</p>
        ) : (
          filteredPrinters.map(printer => (
            <div 
              key={printer.id} 
              className={`flex items-center justify-between p-3 border rounded ${
                printer.status === 'connected' ? 'bg-green-50 border-green-200' : 
                printer.status === 'printing' ? 'bg-blue-50 border-blue-200' : 
                'bg-gray-50'
              }`}
            >
              <div>
                <div className="flex items-center">
                  <p className="font-medium">{printer.name}</p>
                  <span className="ml-2 text-xs" title={`Kết nối qua ${printer.connectionType}`}>
                    {getConnectionTypeIcon(printer.connectionType)}
                  </span>
                  <span className={`ml-2 text-xs px-2 py-0.5 rounded-full ${getCategoryColor(printer.category)}`}>
                    {getCategoryLabel(printer.category)}
                  </span>
                </div>
                <div className="flex items-center mt-1">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    printer.status === 'connected' ? 'bg-green-200 text-green-800' : 
                    printer.status === 'printing' ? 'bg-blue-200 text-blue-800' : 
                    'bg-red-200 text-red-800'
                  }`}>
                    {printer.status === 'connected' ? 'Đã kết nối' : 
                     printer.status === 'printing' ? 'Đang in...' : 
                     'Ngắt kết nối'}
                  </span>
                </div>
              </div>
              <div className="flex space-x-2">
                {printer.status !== 'connected' ? (
                  <button
                    onClick={() => handleConnect(printer.id)}
                    disabled={isConnecting}
                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 text-sm"
                  >
                    {isConnecting ? 'Đang kết nối...' : 'Kết nối'}
                  </button>
                ) : (
                  <button
                    onClick={() => setSelectedPrinter(printer.id)}
                    className={`px-4 py-2 rounded text-sm ${
                      selectedPrinter === printer.id 
                        ? 'bg-orange-600 text-white' 
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    {selectedPrinter === printer.id ? 'Đã chọn' : 'Chọn'}
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <div className="mt-6">
        <button
          onClick={handlePrint}
          disabled={!selectedPrinter || isPrinting || printers.find(p => p.id === selectedPrinter)?.status !== 'connected'}
          className={`w-full py-3 rounded-lg font-medium ${
            !selectedPrinter || isPrinting || printers.find(p => p.id === selectedPrinter)?.status !== 'connected'
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
              : 'bg-orange-600 text-white hover:bg-orange-700'
          }`}
        >
          {isPrinting ? 'Đang in...' : 'In Trực Tiếp Từ Hệ Thống'}
        </button>
      </div>
      
      <div className="mt-6 text-sm text-gray-600">
        <h4 className="font-semibold mb-2">Lưu ý khi phát hành tem ACF:</h4>
        <ul className="list-disc pl-5 space-y-1">
          <li>Chỉ những máy in được Trung tâm ACF chứng nhận mới được sử dụng để in tem ACF</li>
          <li>Kiểm tra kỹ chất lượng in và độ phân giải để đảm bảo mã QR quét tốt</li>
          <li>Các tem in ra phải được lưu trữ và theo dõi theo đúng quy định</li>
        </ul>
        
        <div className="mt-4 p-3 bg-blue-50 rounded border border-blue-100">
          <h4 className="font-semibold mb-1 text-blue-800">Hỗ trợ nhiều loại máy in:</h4>
          <ul className="list-disc pl-5 space-y-1 text-sm">
            <li><span className="font-medium">Công nghiệp:</span> Phù hợp cho sản xuất hàng loạt</li>
            <li><span className="font-medium">Văn phòng:</span> Phù hợp cho in ấn tài liệu, nhãn</li>
            <li><span className="font-medium">Bán lẻ:</span> Phù hợp cho cửa hàng, siêu thị, nhà sách</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default PrinterIntegration;
