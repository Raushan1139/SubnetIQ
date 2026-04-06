// ipUtils.js - All core network calculation logic

export const validateIP = (ip) => {
  const ipRegex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
  return ipRegex.test(ip);
};

export const getIPClass = (ip) => {
  if (!validateIP(ip)) return null;
  const firstOctet = parseInt(ip.split('.')[0], 10);
  
  if (firstOctet >= 1 && firstOctet <= 126) return 'A';
  if (firstOctet >= 128 && firstOctet <= 191) return 'B';
  if (firstOctet >= 192 && firstOctet <= 223) return 'C';
  if (firstOctet >= 224 && firstOctet <= 239) return 'D (Multicast)';
  if (firstOctet >= 240 && firstOctet <= 255) return 'E (Experimental)';
  return 'Loopback / Invalid';
};

export const isPrivate = (ip) => {
  if (!validateIP(ip)) return false;
  const parts = ip.split('.').map(p => parseInt(p, 10));
  
  // 10.0.0.0 – 10.255.255.255
  if (parts[0] === 10) return true;
  // 172.16.0.0 – 172.31.255.255
  if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
  // 192.168.0.0 – 192.168.255.255
  if (parts[0] === 192 && parts[1] === 168) return true;
  
  return false;
};

// Converts an IP dot-decimal to a 32-bit integer
export const ipToInt = (ip) => {
  return ip.split('.').reduce((int, octet) => (int << 8) + parseInt(octet, 10), 0) >>> 0;
};

// Converts a 32-bit integer back to IP dot-decimal
export const intToIp = (int) => {
  return [
    (int >>> 24) & 255,
    (int >>> 16) & 255,
    (int >>> 8) & 255,
    int & 255
  ].join('.');
};

// Converts CIDR (e.g., 24) to Subnet Mask string (e.g., 255.255.255.0)
export const cidrToMask = (cidr) => {
  const maskInt = (0xffffffff << (32 - cidr)) >>> 0;
  return intToIp(maskInt);
};

// Converts ip to binary dot decimal string
export const toBinary = (ip) => {
  return ip.split('.').map(oct => parseInt(oct, 10).toString(2).padStart(8, '0')).join('.');
};

export const calculateSubnetDetails = (ip, cidr) => {
  if (!validateIP(ip)) return null;
  const parsedCidr = parseInt(cidr, 10);
  if (isNaN(parsedCidr) || parsedCidr < 0 || parsedCidr > 32) return null;

  const ipInt = ipToInt(ip);
  const maskInt = (0xffffffff << (32 - parsedCidr)) >>> 0;
  const networkInt = (ipInt & maskInt) >>> 0;
  const broadcastInt = (networkInt | (~maskInt)) >>> 0;

  const totalHosts = Math.pow(2, 32 - parsedCidr);
  const usableHosts = totalHosts > 2 ? totalHosts - 2 : 0;
  
  let firstIpInt = networkInt + 1;
  let lastIpInt = broadcastInt - 1;

  // Handle /31 and /32 edge cases
  if (parsedCidr === 32) {
    firstIpInt = networkInt;
    lastIpInt = broadcastInt;
  } else if (parsedCidr === 31) {
    firstIpInt = networkInt;
    lastIpInt = broadcastInt;
  }

  return {
    ipAddress: ip,
    subnetMask: cidrToMask(parsedCidr),
    cidr: parsedCidr,
    networkAddress: intToIp(networkInt),
    broadcastAddress: intToIp(broadcastInt),
    firstIP: intToIp(firstIpInt),
    lastIP: intToIp(lastIpInt),
    totalHosts,
    usableHosts,
    wildcardMask: intToIp((~maskInt) >>> 0),
    ipBinary: toBinary(ip),
    maskBinary: toBinary(cidrToMask(parsedCidr)),
    networkClass: getIPClass(ip),
    isPrivate: isPrivate(ip)
  };
};
